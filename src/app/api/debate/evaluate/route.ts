// src/app/api/debate/evaluate/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { openai } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { randomUUID } from 'node:crypto';

// ---------- Input Validation Schema ----------
const EvalRequestSchema = z.object({
  debateId: z.string(),
  userId: z.string(),
  transcript: z.string().min(1, "Transcript cannot be empty"),
});

// ---------- Structured Judge Output Schema ----------
const JudgeResultSchema = z.object({
  score: z.number().int().min(0).max(100),
  feedback: z.array(z.string()),
});

type JudgeResult = z.infer<typeof JudgeResultSchema>;

/**
 * Isolated wrapper to call a specific LLM judge with structured JSON output and a timeout fallback.
 */
async function callJudgeWithFallback(
  judgeName: string,
  systemPrompt: string,
  transcript: string,
  timeoutMs = 15000
): Promise<JudgeResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await generateObject({
      model: openai('gpt-4o-mini'),
      schema: JudgeResultSchema,
      system: systemPrompt,
      prompt: `Please evaluate the following debate transcript:\n\n${transcript}`,
      abortSignal: controller.signal,
    });

    return response.object;
  } catch (error) {
    console.error(`Error in ${judgeName} judge evaluation:`, error);
    let errorMessage = 'Failed to retrieve analysis due to an internal error';
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        errorMessage = 'Evaluation timed out after 15 seconds';
      } else {
        errorMessage = error.message;
      }
    }

    // Return generic/safe fallback values so the parent API route does not crash
    return {
      score: 70, // neutral default score
      feedback: [`[${judgeName} Fallback] ${errorMessage}`],
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = EvalRequestSchema.parse(raw);
    const { debateId, userId, transcript } = parsed;

    // Define the system profiles for the three judges
    const judgePrompts = {
      logician: 
        `You are "Judge 1: The Logician", an objective evaluation agent focusing exclusively on structural integrity. ` +
        `Analyze the debate transcript for broken deductive chains, logical fallacies, invalid inferences, and contradictions ` +
        `made by the user. Rate their performance from 0 to 100 and provide an array of specific textual logic errors found.`,
        
      researcher: 
        `You are "Judge 2: The Researcher", an objective evaluation agent focusing exclusively on information grounding. ` +
        `Scan the transcript for unsubstantiated premises, blind assumptions, and phrases like "everyone knows" or "studies show" ` +
        `that lack citations. Identify where empirical evidence, data points, or counter-examples were missing. ` +
        `Rate their performance from 0 to 100 and provide an array of specific evidentiary gaps.`,
        
      rhetorician: 
        `You are "Judge 3: The Rhetorician", an objective evaluation agent focusing exclusively on communication and presentation dynamics. ` +
        `Analyze emotional pacing, tone shifts, engagement level, structural delivery style, and the effective use of ethos, pathos, and logos. ` +
        `Rate their performance from 0 to 100 and provide an array of rhetorical insights.`,
    };

    // Run all three LLM calls concurrently using settled promises to prevent timeouts from failing the request
    const results = await Promise.allSettled([
      callJudgeWithFallback('Logician', judgePrompts.logician, transcript),
      callJudgeWithFallback('Researcher', judgePrompts.researcher, transcript),
      callJudgeWithFallback('Rhetorician', judgePrompts.rhetorician, transcript),
    ]);

    // Extract results helper
    const getResult = (settledResult: PromiseSettledResult<JudgeResult>, fallbackName: string): JudgeResult => {
      if (settledResult.status === 'fulfilled') {
        return settledResult.value;
      }
      return {
        score: 70,
        feedback: [`[${fallbackName} Error] General request settlement failure`],
      };
    };

    const logician = getResult(results[0], 'Logician');
    const researcher = getResult(results[1], 'Researcher');
    const rhetorician = getResult(results[2], 'Rhetorician');

    // Calculate the mathematical average score (arithmetic average formatted to a single decimal place)
    const masterScore = parseFloat(
      ((logician.score + researcher.score + rhetorician.score) / 3).toFixed(1)
    );

    // Save database records via a transaction to maintain consistency
    const evaluation = await prisma.$transaction(async (tx: any) => {
      // 1. Ensure the User exists in the database
      await tx.user.upsert({
        where: { id: userId },
        update: {},
        create: { id: userId },
      });

      // 2. Ensure the parent Debate exists in the database
      await tx.debate.upsert({
        where: { id: debateId },
        update: {},
        create: {
          id: debateId,
          status: 'ACTIVE',
        },
      });

      // 3. Create the evaluation record
      const evalRecord = await tx.debateEvaluation.create({
        data: {
          id: randomUUID(),
          debateId,
          userId,
          masterScore,
          logicScore: logician.score,
          logicFeedback: logician.feedback,
          researchScore: researcher.score,
          researchFeedback: researcher.feedback,
          rhetoricScore: rhetorician.score,
          rhetoricFeedback: rhetorician.feedback,
        },
      });

      // 4. Update the parent Debate status to COMPLETED
      await tx.debate.update({
        where: { id: debateId },
        data: { status: 'COMPLETED' },
      });

      return evalRecord;
    });

    return NextResponse.json(evaluation);

  } catch (error) {
    console.error('API Error in /api/debate/evaluate:', error);
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

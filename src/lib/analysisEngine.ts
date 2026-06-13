import { z } from 'zod';

/**
 * Strict schema for analysis results.
 */
export const analysisResultSchema = z.object({
  fallacies: z.array(
    z.object({
      type: z.string(),
      explanation: z.string(),
      suggestion: z.string(),
    })
  ),
  scores: z.object({
    claimQuality: z.number().int().min(0).max(10),
    evidenceScore: z.number().int().min(0).max(10),
    logicScore: z.number().int().min(0).max(10),
    persuasionScore: z.number().int().min(0).max(10),
  }),
});

type AnalysisResult = z.infer<typeof analysisResultSchema>;

/**
 * Detect logical fallacies in a user message.
 */
function detectFallacies(text: string) {
  const lower = text.toLowerCase();
  const findings: AnalysisResult['fallacies'] = [];

  const fallacyMap: Record<string, { type: string; explanation: string; suggestion: string }> = {
    adHominem: {
      type: 'Ad Hominem',
      explanation: 'Attacks the opponent\'s character rather than the argument.',
      suggestion: 'Focus on the argument, not the person.',
    },
    strawman: {
      type: 'Strawman',
      explanation: 'Misrepresents the opponent\'s position to make it easier to attack.',
      suggestion: 'Restate the actual claim before refuting.',
    },
    appealToPopularity: {
      type: 'Appeal to Popularity',
      explanation: 'Claims something is true because many people believe it.',
      suggestion: 'Provide evidence rather than popularity.',
    },
    falseDilemma: {
      type: 'False Dilemma',
      explanation: 'Presents only two options when more exist.',
      suggestion: 'Acknowledge alternative possibilities.',
    },
  };

  if (/\b(stupid|clueless|corrupt|biased)\b/.test(lower)) {
    findings.push({ ...fallacyMap.adHominem });
  }
  if (/\b(straw ?man|misrepresent)\b/.test(lower)) {
    findings.push({ ...fallacyMap.strawman });
  }
  if (/\b(popular|most people|everyone thinks)\b/.test(lower)) {
    findings.push({ ...fallacyMap.appealToPopularity });
  }
  if (/\b(either|or)\b/.test(lower) && !/\b(and|both)\b/.test(lower)) {
    findings.push({ ...fallacyMap.falseDilemma });
  }

  return findings;
}

/**
 * Simple scoring heuristics returning integers 0‑10.
 */
function scoreMessage(text: string): Omit<AnalysisResult['scores'], never> {
  const words = text.trim().split(/\s+/).length;
  const lower = text.toLowerCase();

  let claimQuality = 5;
  let evidenceScore = 5;
  let logicScore = 5;
  let persuasionScore = 5;

  if (lower.includes('therefore') || lower.includes('because')) claimQuality += 2;
  if (/\d+/.test(lower)) evidenceScore += 2;
  if (lower.includes('why') || lower.includes('how')) persuasionScore += 2;
  if (words > 20) {
    claimQuality += 1;
    evidenceScore += 1;
    logicScore += 1;
    persuasionScore += 1;
  }

  // Clamp to 0‑10
  const clamp = (n: number) => Math.min(10, Math.max(0, n));
  return {
    claimQuality: clamp(claimQuality),
    evidenceScore: clamp(evidenceScore),
    logicScore: clamp(logicScore),
    persuasionScore: clamp(persuasionScore),
  };
}

/**
 * Public function used by the API route.
 * Returns a fully validated analysis result.
 */
export async function analyzeMessage(message: string, persona: string): Promise<AnalysisResult> {
  // In a real system we would tailor the analysis to the persona.
  // For this implementation we ignore persona but keep the signature.
  const fallacies = detectFallacies(message);
  const scores = scoreMessage(message);

  const raw = { fallacies, scores };
  // Validate against Zod schema – will throw if mismatched.
  return analysisResultSchema.parse(raw);
}

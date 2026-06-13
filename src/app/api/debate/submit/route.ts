import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';
import { NextResponse } from 'next/server';
import { analyzeMessage } from '@/lib/analysisEngine';

/**
 * POST /api/debate/submit
 * Accepts a user message, debate ID and chosen persona, then:
 *   1. Streams the opponent's reply back to the client as a plain‑text stream.
 *   2. Runs a heavy logical analysis in parallel and appends the JSON result
 *      to the stream once the text response completes.
 *
 * The client can parse the stream – the textual part arrives first, followed
 * by a line containing "---analysis---" and then a JSON payload.
 */
export async function POST(request: Request) {
  try {
    const { message, debateId, persona } = await request.json();

    // Kick off the analysis without awaiting it – it runs in the background.
    const analysisPromise = (async () => {
      try {
        const result = await analyzeMessage(message, persona);
        return { success: true, data: result };
      } catch (e) {
        return { success: false, error: (e as Error).message };
      }
    })();

    // Prepare a ReadableStream that will first forward the AI text stream
    // and later append the analysis payload.
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // 1️⃣ Stream the opponent's reply.
          const response = await streamText({
            model: openai('gpt-4o-mini'),
            prompt: `You are ${persona}. Respond to the user's argument:
${message}`,
          });

          // `response.textStream` yields string chunks.
          for await (const chunk of response.textStream) {
            controller.enqueue(encoder.encode(chunk));
          }

          // 2️⃣ When the text stream finishes, wait for analysis.
          const analysis = await analysisPromise;
          const payload = JSON.stringify(analysis);
          // Insert a clear delimiter – client side knows to split on this.
          const delimiter = '\n---analysis---\n';
          controller.enqueue(encoder.encode(delimiter + payload));
        } catch (err) {
          // Propagate a readable error message to the client.
          const errMsg = `\n[ERROR] ${(err as Error).message}`;
          controller.enqueue(encoder.encode(errMsg));
        } finally {
          controller.close();
        }
      },
    });

    // Return a plain‑text streaming response (no SSE framing needed).
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    // Synchronous parsing error – return JSON error response.
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 }
    );
  }
}

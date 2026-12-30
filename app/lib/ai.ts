import {
  GoogleGenerativeAI,
  GoogleGenerativeAIFetchError,
  type ResponseSchema,
} from '@google/generative-ai';
import { AppError } from './errors';

/** gemini-2.0-flash was shut down on June 1, 2026. This is the replacement that Google names for it. */
const DEFAULT_MODEL = 'gemini-3.6-flash';
/** Shorter than `maxDuration` of the routes, so that the person gets an answer and not a cut connection. */
const TIMEOUT = 50_000;

interface Options {
  system: string;
  prompt: string;
  schema?: ResponseSchema;
}

export async function generate({ system, prompt, schema }: Options): Promise<string> {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error('API_KEY is not set');
  const client = new GoogleGenerativeAI(apiKey);
  const deadline = Date.now() + TIMEOUT;

  let model = process.env.MODEL_NAME || DEFAULT_MODEL;
  let useSchema = Boolean(schema);
  let retried = false;

  for (;;) {
    try {
      const { response } = await client
        .getGenerativeModel(
          {
            model,
            systemInstruction: system,
            generationConfig: useSchema
              ? { responseMimeType: 'application/json', responseSchema: schema }
              : undefined,
          },
          { timeout: Math.max(1, deadline - Date.now()) },
        )
        .generateContent(prompt);
      const text = response.text().trim();
      if (!text) throw new AppError('format');
      return text;
    } catch (error) {
      if (error instanceof AppError) throw error;
      const status = error instanceof GoogleGenerativeAIFetchError ? error.status : undefined;

      if (status === 404 && model !== DEFAULT_MODEL) {
        console.warn(
          `[ai] Model ${model} is not available, using ${DEFAULT_MODEL}. Check MODEL_NAME.`,
        );
        model = DEFAULT_MODEL;
        continue;
      }
      if (status === 400 && useSchema) {
        console.warn(`[ai] Model ${model} refused the schema, asking without it.`);
        useSchema = false; // the prompt describes the same JSON in words
        continue;
      }
      const busy = status === 429 || status === 500 || status === 503;
      if (busy && !retried && deadline - Date.now() > 20_000) {
        retried = true;
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }
      if (
        busy ||
        (error instanceof Error && /abort|timed? ?out/i.test(error.name + error.message))
      ) {
        console.warn('[ai] Busy or too slow:', status ?? error);
        throw new AppError('busy');
      }
      throw error;
    }
  }
}

export const GEMINI_MODELS = [
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.7-flash',
  'gemini-3.8-flash',
];

export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

interface CallGeminiOptions {
  parts: GeminiPart[];
  temperature?: number;
  maxOutputTokens?: number;
}

export class GeminiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeminiConfigError';
  }
}

export class GeminiServiceError extends Error {
  details: string;
  constructor(message: string, details: string) {
    super(message);
    this.name = 'GeminiServiceError';
    this.details = details;
  }
}

/**
 * Call Google Gemini API with automatic multi-model fallback and strict JSON parsing.
 */
export async function callGeminiJson<T>({
  parts,
  temperature = 0.5,
  maxOutputTokens,
}: CallGeminiOptions): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new GeminiConfigError(
      '尚未設定 GEMINI_API_KEY，請在 .env.local 或 Vercel 環境變數中填寫有效的 API Key。'
    );
  }

  let lastError = '未知錯誤';

  for (const model of GEMINI_MODELS) {
    try {
      const generationConfig: Record<string, unknown> = {
        responseMimeType: 'application/json',
        temperature,
      };
      if (maxOutputTokens) {
        generationConfig.maxOutputTokens = maxOutputTokens;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 14000);

      let response: Response;
      try {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts }],
              generationConfig,
            }),
          }
        );
      } finally {
        clearTimeout(timeoutId);
      }

      if (!response.ok) {
        const errData = await response.text();
        console.warn(`Model ${model} returned status ${response.status}:`, errData);
        lastError = `Model ${model} (${response.status}): ${errData}`;
        continue;
      }

      const data = await response.json();
      const rawContent = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!rawContent) {
        console.warn(`Model ${model} returned empty content.`);
        lastError = `Model ${model} returned empty content.`;
        continue;
      }

      let cleanJson = rawContent.trim();
      if (cleanJson.startsWith('```json')) {
        cleanJson = cleanJson.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanJson.startsWith('```')) {
        cleanJson = cleanJson.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      return JSON.parse(cleanJson) as T;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`Error attempting model ${model}:`, msg);
      lastError = msg;
    }
  }

  throw new GeminiServiceError(
    'AI 服務目前連線繁忙或配額受限，請稍候 30 秒再試一次！',
    lastError
  );
}

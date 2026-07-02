type GeminiGenerateTextArgs = {
  apiKey: string;
  system?: string;
  prompt: string;
  model?: string;
  temperature?: number;
};

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

export function getGeminiApiKey(required: true): string;
export function getGeminiApiKey(required: false): string | null;
export function getGeminiApiKey(required = true): string | null {
  const key = (process.env.GEMINI_API_KEY || "").trim();

  if (!key && required) {
    throw new Error("GEMINI_API_KEY missing");
  }

  return key || null;
}

export async function generateGeminiText({
  apiKey,
  system,
  prompt,
  model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
  temperature = 0.4,
}: GeminiGenerateTextArgs): Promise<{ text: string }> {
  if (!apiKey?.trim()) {
    throw new Error("GEMINI_API_KEY missing");
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...(system
        ? {
            systemInstruction: {
              parts: [{ text: system }],
            },
          }
        : {}),
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature,
        responseMimeType: "application/json",
      },
    }),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload?.error?.message || payload?.message || response.statusText || "Gemini request failed";

    throw new Error(`Gemini API error ${response.status}: ${message}`);
  }

  const text = payload?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text || "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return { text };
}

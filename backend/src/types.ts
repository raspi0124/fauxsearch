export interface Env {
  AI_GATEWAY_URL: string;
  GEMINI_KEY: string;
  LOGS: R2Bucket;
}

export interface GeminiRequest {
  contents: Array<{
    role: string;
    parts: Array<{ text: string }>;
  }>;
  generationConfig: {
    responseMimeType?: string;
    responseSchema?: object;
  };
}

export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>;
    };
  }>;
}

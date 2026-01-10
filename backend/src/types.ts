export interface Env {
  AI_GATEWAY_URL_OPENROUTER: string;
  AI_GATEWAY_URL_WORKERS_AI: string;
  GEMINI_KEY: string;
  GEMINI_BILLED_KEY: string;
  OPENROUTER_KEY: string;
  CLOUDFLARE_API_TOKEN: string;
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
    responseModalities?: string[];
  };
}

export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }>;
    };
  }>;
}

export interface OpenRouterRequest {
  model: string;
  messages: Array<{
    role: "system" | "user" | "assistant";
    content: string;
  }>;
  response_format?: {
    type: "json_object";
    schema?: object;
  };
  max_tokens?: number;
  temperature?: number;
}

export interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
      role: string;
      tool_calls?: Array<{
        id: string;
        type: "function";
        function: {
          name: string;
          arguments: string;
        };
      }>;
    };
    finish_reason: string;
    index: number;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface WorkersAIImageRequest {
  prompt: string;
  num_steps?: number;
  strength?: number;
  guidance?: number;
}

export interface WorkersAIImageResponse {
  success: boolean;
  result: {
    image: string; // base64 encoded image
  };
  errors?: Array<{
    code: number;
    message: string;
  }>;
}


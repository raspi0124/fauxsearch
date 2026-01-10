export interface SearchRequest {
  query: string;
  n?: number;
}

export interface SearchResult {
  title: string;
  snippet: string;
  pseudoUrl: string;
  publishedAt: string;
}

export interface SearchResponse {
  results: SearchResult[];
}

export interface PageRequest {
  query: string;
  idx: number;
}

export interface PageResponse {
  html: string;
}

export interface AIGatewayConfig {
  url: string;
  apiKey: string;
  model: string;
  temperature: number;
  topP: number;
  topK: number;
  cacheTtl: number;
}
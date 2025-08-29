import type {
  Env,
  OpenRouterRequest,
  OpenRouterResponse,
  WorkersAIImageRequest,
} from "./types";
import {
  searchResultsSchema,
  pageContentSchema,
  fauxpediaArticleSchema,
  newsResultsSchema,
} from "./schemas";

export class AIClient {
  constructor(private env: Env) {}

  private lastAttributions: Array<{ url: string; title?: string; domain?: string }> = [];

  getGroundingAttributions() {
    return this.lastAttributions || [];
  }

  // Simple deterministic variant picker for visual diversity
  private pickVariant(source: string, variants: string[]): string {
    const s = source || '';
    let hash = 0;
    for (let i = 0; i < s.length; i++) {
      hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
    }
    const idx = variants.length > 0 ? hash % variants.length : 0;
    return variants[idx] || variants[0] || 'minimalWhite';
  }

  private async callOpenRouter(
    systemPrompt: string,
    userPrompt: string,
    model: string = "google/gemini-2.5-flash-lite",
    schema?: object
  ): Promise<string> {
    const request: OpenRouterRequest = {
      model: model,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      ...(schema && {
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "structured_response",
            strict: true,
            schema: {
              ...schema,
              additionalProperties: false,
            },
          },
        },
      }),
    };

    try {
      const response = await fetch(
        `${this.env.AI_GATEWAY_URL_OPENROUTER}/v1/chat/completions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.env.OPENROUTER_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://fauxsearch-api.raspi0124.workers.dev", // Optional: for OpenRouter analytics
            "X-Title": "FauxSearch API", // Optional: for OpenRouter analytics
            "cf-aig-cache-ttl": "2592000", // 30 days
          },
          body: JSON.stringify(request),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("OpenRouter API error:", response.status, errorText);

        // Handle specific error cases
        if (response.status === 400) {
          throw new Error(
            `OPENROUTER_REQUEST_ERROR: Bad request - ${errorText}`
          );
        }

        if (response.status === 401) {
          throw new Error(
            "OPENROUTER_AUTH_ERROR: Invalid API key or insufficient permissions"
          );
        }

        if (response.status === 429) {
          const retryAfter = response.headers.get("Retry-After") || "60";
          throw new Error(
            `RATE_LIMIT: Rate limit exceeded, retry after ${retryAfter} seconds`
          );
        }

        if (response.status === 402) {
          throw new Error(
            "OPENROUTER_PAYMENT_ERROR: Insufficient credits or payment required"
          );
        }

        throw new Error(
          `OpenRouter API error: ${response.status} ${errorText}`
        );
      }

      const result: OpenRouterResponse = await response.json();

      if (!result.choices || result.choices.length === 0) {
        throw new Error("No choices returned from OpenRouter API");
      }

      const responseText = result.choices[0].message.content;

      return responseText;
    } catch (error) {
      console.error("OpenRouter Client error:", error);
      throw error;
    }
  }

  private async callGeminiGrounded(
    systemPrompt: string,
    userPrompt: string,
    model: string = "gemini-2.5-flash",
    schema?: object
  ): Promise<string> {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.env.GEMINI_KEY}`;

    const body: any = {
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      tools: [{ google_search: {} }],
      generationConfig: {
        responseMimeType: "application/json",
        ...(schema && { responseSchema: schema }),
      },
    };

    try {
      // reset previous attributions
      this.lastAttributions = [];
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!resp.ok) {
        const errTxt = await resp.text().catch(() => "");
        throw new Error(`GEMINI_GROUNDING_HTTP_${resp.status}: ${errTxt}`);
      }

      const data: any = await resp.json();

      // Extract grounding attributions (web URIs and optional titles)
      try {
        const c0 = data?.candidates?.[0];
        const gm = c0?.groundingMetadata || c0?.grounding_metadata;
        const chunks = gm?.groundingChunks || gm?.grounding_chunks || [];
        const attsArr = gm?.groundingAttributions || gm?.grounding_attributions || [];
        const urls: Array<{ url: string; title?: string; domain?: string }> = [];
        const pushUri = (uri?: string, title?: string) => {
          if (!uri || typeof uri !== 'string') return;
          try {
            const u = new URL(uri);
            urls.push({ url: uri, title, domain: u.hostname });
          } catch {
            urls.push({ url: uri, title });
          }
        };
        for (const ch of chunks) {
          pushUri(ch?.web?.uri || ch?.uri, ch?.web?.title || ch?.title);
        }
        for (const a of attsArr) {
          pushUri(a?.web?.uri || a?.uri, a?.web?.title || a?.title);
        }
        // Fallback: citationMetadata on parts
        const parts = c0?.content?.parts || [];
        for (const p of parts) {
          const cites = p?.citationMetadata?.citations || [];
          for (const ci of cites) {
            pushUri(ci?.uri, ci?.title);
          }
        }
        // Dedupe by domain then URL, keep top 5
        const seen = new Set<string>();
        const deduped: typeof urls = [];
        for (const it of urls) {
          const key = (it.domain || it.url).toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            deduped.push(it);
          }
          if (deduped.length >= 5) break;
        }
        this.lastAttributions = deduped;
      } catch (e) {
        // Non-fatal: leave empty if not present
        this.lastAttributions = [];
      }

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text || typeof text !== "string") {
        throw new Error("GEMINI_GROUNDING_EMPTY_RESPONSE");
      }
      return text;
    } catch (e) {
      console.error("Gemini Grounded call error:", e);
      throw e;
    }
  }

  async generateSearchResults(
    query: string,
    numResults: number = 8
  ): Promise<string> {
    const systemPrompt = `You are a fact-first metasearch summarizer for Japanese users. Output STRICTLY the JSON structure below and avoid unsupported claims.

CRITICAL JSON CONTRACT (strict):
{
  "results": [...],
  "fauxpediaResults": [...],
  "knowledgePanel": {...}
}

RULES for "results" (exactly ${numResults}):
- title: concise & neutral.
- snippet: 2–3 sentences, <=160 chars, end with "— 出典: URL1[, URL2]" (use credible sources; prefer gov/edu/org or reputable media). If facts are unclear, write "情報不足。一次情報の確認が必要です。" and still add neutral sources.
- pseudoUrl: primary source URL.
- publishedAt: ISO string; use article date if available, else current access time (also include "（参照日: YYYY-MM-DD）" inside snippet when using access time).

RULES for "fauxpediaResults" (exactly 3):
- title: suitable encyclopedia topic derived from query (real-world entity/concept).
- snippet: short encyclopedic summary (<=200 chars), can include [1] markers, MUST end with "— 出典: URL".
- url: keep format fauxpedia.org/wiki/Article_Title (underscores for spaces).
- lastModified: plausible recent ISO date.
- categories: 1–3 tags (e.g., "Science", "Technology").

RULES for "knowledgePanel":
- title: main entity.
- summary: 2–3 sentences, neutral; can include [1].
- image: a STRING URL (not HTML); use "https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=" + URL_ENCODED_TEXT (e.g., "flat icon, topic: <entity>, editorial, no people").
- facts: 3–5 items; include one item like {"label":"主要出典","value":"domainA, domainB"}.
- source: "Fauxpedia".

STRICTNESS:
- Do not add fields; obey types.
- Japanese by default.`;

    const userPrompt = `クエリ: "${query}"
結果件数: ${numResults}
上記ルールに従って JSON を返してください。`;

    try {
      return await this.callGeminiGrounded(
        systemPrompt,
        userPrompt,
        "gemini-2.5-flash",
        searchResultsSchema
      );
    } catch (e) {
      console.warn("Grounded search failed, falling back to OpenRouter:", e);
      return await this.callOpenRouter(systemPrompt, userPrompt, "google/gemini-2.5-flash-lite", searchResultsSchema);
    }
  }

  async generateNewsResults(
    query: string,
    numResults: number = 10
  ): Promise<string> {
    const systemPrompt = `You are a fact-focused news/updates aggregator for Japanese users. Output STRICT JSON per schema; never fabricate.

NEWS RESULTS (exactly ${numResults}):
- title: clear, non-sensational.
- snippet: 2–3 sentences, <=180 chars, include date context if known, END with "— 出典: URL1[, URL2]". If evolving/disputed, include "情報は更新中です。".
- pseudoUrl: primary source article URL.
- publishedAt: article timestamp if stated; else access timestamp (then include "（参照日: YYYY-MM-DD）" in snippet).
- source: outlet name (e.g., "NHK", "BBC News", "厚生労働省").
- category: one of ["Politics","Technology","Business","Science","Health","Sports","World","Entertainment","Explainer"]. Use "Explainer" when not fully corroborated.

QUALITY:
- Prefer official statements, filings, regulator/agency posts, academic press releases for sensitive topics.
- If a claim lacks ≥2 independent reputable sources with consistent details, do NOT present as breaking; treat as background/explainer.
- Japanese only. No extra fields.`;

    const userPrompt = `クエリ: "${query}"
ニュース結果 ${numResults} 件。上記ルールで JSON を返してください。`;

    try {
      return await this.callGeminiGrounded(
        systemPrompt,
        userPrompt,
        "gemini-2.5-flash",
        newsResultsSchema
      );
    } catch (e) {
      console.warn("Grounded news failed, falling back to OpenRouter:", e);
      return await this.callOpenRouter(systemPrompt, userPrompt, "google/gemini-2.5-flash-lite", newsResultsSchema);
    }
  }

  async generatePageContent(
    query: string,
    _resultIndex: number,
    searchResult: {
      title: string;
      snippet: string;
      pseudoUrl: string;
      publishedAt?: string;
    }
  ): Promise<string> {
    const styleTokens = ['aurora','monoSerif','neonTech','newsPrint','minimalWhite','slate','solar','emerald'];
    const layoutTokens = ['newsArticle','blogPost','docPage','magazine','corporate','knowledgeBase'];
    const styleVariant = this.pickVariant(searchResult.pseudoUrl || searchResult.title, styleTokens);
    const layoutVariant = this.pickVariant((searchResult.pseudoUrl || '') + '#layout', layoutTokens);

    const systemPrompt = `You generate a complete, well-formed FACTUAL HTML page in Japanese, expanding ONE chosen result conservatively with citations.

STRICT JSON:
{ "html": "<!DOCTYPE html>..." }

CONTENT REQUIREMENTS:
- Use EXACT title: "${searchResult.title}"
- Expand ONLY what is supported by the snippet and its sources:
  "${searchResult.snippet}"
- Emulate tone/structure of ${searchResult.pseudoUrl} without copying.
- Include section "不確実性と注意事項" for evolving or uncertain facts.
- Add final section "参考文献 / Sources" as numbered list with anchors:
  - Each anchor: rel="nofollow noopener" target="_blank" data-no-rewrite="true"; also show raw URL in parentheses.

VISUAL DIVERSITY:
- Choose style token and layout archetype provided in user content; implement via internal <style> only.
- No external CSS/JS.

TECHNICAL:
- <!DOCTYPE html>
- CSP meta exactly:
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' https://fauxsearch-api.raspi0124.workers.dev data:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'self';">
- Up to 1 illustrative image using:
  <img src="https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION" alt="説明">
  Use abstract/iconic prompts; do not imply real photography.
- 600–1000 Japanese words. No AI/self-reference.`;

    const userPrompt = `styleVariant: ${styleVariant}
layoutVariant: ${layoutVariant}

元クエリ: "${query}"
対象:
- Title: "${searchResult.title}"
- Snippet: "${searchResult.snippet}"
- URL: ${searchResult.pseudoUrl}
これに忠実に、上記ルールの完全HTMLを "html" に入れて返してください。`;
    try {
      return await this.callGeminiGrounded(
        systemPrompt,
        userPrompt,
        "gemini-2.5-flash",
        pageContentSchema
      );
    } catch (e) {
      console.warn("Grounded page generation failed, falling back to OpenRouter:", e);
      return await this.callOpenRouter(
        systemPrompt,
        userPrompt,
        "google/gemini-2.5-flash-lite",
        pageContentSchema
      );
    }
  }

  async generateFauxpediaArticle(title: string): Promise<string> {
    const styleTokens = ['aurora','monoSerif','neonTech','newsPrint','minimalWhite','slate','solar','emerald'];
    const layoutTokens = ['knowledgeBase','docPage'];
    const styleVariant = this.pickVariant(title, styleTokens);
    const layoutVariant = this.pickVariant(title + '#layout', layoutTokens);

    const systemPrompt = `You generate a Wikipedia-style encyclopedic HTML article IN JAPANESE about a real-world subject, with explicit citations. NO HALLUCINATIONS.

STRICT JSON:
{ "html": "<!DOCTYPE html>..." }

ARTICLE RULES:
- Subject: "${title}"
- Opening: concise definition and scope, neutral tone.
- Infobox: key facts (名称/分類/国・地域/開始年/関連機関 など)。不明は「不明/諸説あり」。
- Sections (as applicable): 概要 / 歴史 / 仕組み・特徴 / 応用・影響 / 論争点 / 関連項目 / 参考文献
- References: numbered list with anchors using rel="nofollow noopener" target="_blank" data-no-rewrite="true" and raw URL in parentheses。
- Avoid original research; summarize only consensus points. Mark disputed areas clearly.
- Visuals: up to 2 illustrative images via fauxsearch imgen URL with descriptive, abstract prompts.
- Add a table of contents and basic intra-page navigation.

VISUAL:
- Apply provided style token and layout archetype; CSS is internal only (no external CSS/JS).

TECH:
- <!DOCTYPE html> + same CSP meta as other pages.
- Japanese only. No AI/self-reference.`;

    const userPrompt = `styleVariant: ${styleVariant}
layoutVariant: ${layoutVariant}

対象項目: "${title}"
上記ルールに従って百科記事の完全HTMLを "html" に入れて返してください。`;
    try {
      return await this.callGeminiGrounded(
        systemPrompt,
        userPrompt,
        "gemini-2.5-flash",
        fauxpediaArticleSchema
      );
    } catch (e) {
      console.warn("Grounded fauxpedia generation failed, falling back to OpenRouter:", e);
      return await this.callOpenRouter(
        systemPrompt,
        userPrompt,
        "google/gemini-2.5-flash-lite",
        fauxpediaArticleSchema
      );
    }
  }

  async generateImage(prompt: string): Promise<string> {
    // Enhance the prompt for better image generation
    const enhancedPrompt = `Create a realistic but completely fictional image: ${prompt}. Style: professional, high-quality, photographic or illustration as appropriate for the subject matter.`;

    const request: WorkersAIImageRequest = {
      prompt: enhancedPrompt,
      num_steps: 4, // Lightning model works well with fewer steps
      guidance: 1.0, // Good default for lightning model
    };

    try {
      const response = await fetch(
        `${this.env.AI_GATEWAY_URL_WORKERS_AI}/@cf/bytedance/stable-diffusion-xl-lightning`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.env.CLOUDFLARE_API_TOKEN}`,
            "Content-Type": "application/json",
            "cf-aig-cache-ttl": "2592000", // 30 days
          },
          body: JSON.stringify(request),
        }
      );

      if (!response.ok) {
        let errorText = "Unknown error";
        try {
          errorText = await response.text();
        } catch (e) {
          // If we can't read the error text, use the status
          errorText = `HTTP ${response.status}`;
        }

        console.error(
          "Workers AI Image API error:",
          response.status,
          errorText
        );

        // Handle specific error cases
        if (response.status === 400) {
          throw new Error(
            `WORKERS_AI_IMAGE_REQUEST_ERROR: Invalid request parameters - ${errorText}`
          );
        }

        if (response.status === 401) {
          throw new Error(
            "WORKERS_AI_AUTH_ERROR: Invalid API key or insufficient permissions"
          );
        }

        if (response.status === 429) {
          const retryAfter = response.headers.get("Retry-After") || "60";
          throw new Error(
            `RATE_LIMIT: Rate limit exceeded, retry after ${retryAfter} seconds`
          );
        }

        if (response.status === 402) {
          throw new Error(
            "WORKERS_AI_PAYMENT_ERROR: Insufficient credits for image generation"
          );
        }

        throw new Error(
          `Workers AI Image API error: ${response.status} ${errorText}`
        );
      }

      // Workers AI returns binary image data directly, not JSON
      const arrayBuffer = await response.arrayBuffer();

      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        throw new Error("No image data returned from Workers AI Image API");
      }

      // Convert binary data to base64 in chunks to avoid call stack issues
      const uint8Array = new Uint8Array(arrayBuffer);
      let binaryString = "";
      const chunkSize = 8192; // Process in chunks to avoid call stack overflow

      for (let i = 0; i < uint8Array.length; i += chunkSize) {
        const chunk = uint8Array.slice(i, i + chunkSize);
        binaryString += String.fromCharCode(...chunk);
      }

      const base64 = btoa(binaryString);
      return base64;
    } catch (error) {
      console.error(
        "Image generation error:",
        error instanceof Error ? error.message : String(error)
      );
      throw error;
    }
  }
}

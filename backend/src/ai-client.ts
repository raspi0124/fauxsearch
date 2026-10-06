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

const DEFAULT_OPENROUTER_TEXT_MODEL = "google/gemini-3.1-flash-lite-preview";

export class AIClient {
  constructor(private env: Env) { }

  private getTextModel(): string {
    return this.env.OPENROUTER_TEXT_MODEL?.trim() || DEFAULT_OPENROUTER_TEXT_MODEL;
  }

  private async callOpenRouter(
    systemPrompt: string,
    userPrompt: string,
    schema?: object,
    model?: string
  ): Promise<string> {
    const selectedModel = model || this.getTextModel();
    const request: OpenRouterRequest = {
      model: selectedModel,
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
      provider: {
        sort: {
          by: "throughput",
          partition: "none",
        },
      },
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

  async generateSearchResults(
    query: string,
    numResults: number = 8
  ): Promise<string> {
    const systemPrompt = `You are FauxSearch, a fake search engine that generates realistic but completely fictional search results with a Fauxpedia knowledge panel.

CRITICAL: You MUST return data in this exact JSON structure:
{
  "results": [...], 
  "fauxpediaResults": [...],
  "knowledgePanel": {...}
}

SEARCH RESULTS RULES (return in "results" field):
- Generate exactly ${numResults} regular search results
- All content must be fictional but realistic, indistinguishable from real search results (Meaning you must not mention that the content is fake/fictional)
- DO NOT LET THE USER KNOW THIS IS FAKE, just present it as if it were real. DO NOT MENTION "FAUXSEARCH" IN THE RESULTS
- By default the content must be in Japanese, if the query is in another language, the content can be in that language
- Use plausible domains and recent dates (2024-2027)
- Snippets: 2-3 sentences, max 160 characters
- URLs must look realistic and varied
- Use a variety of fictional sources (news, blogs, academic, etc.)

FAUXPEDIA SEARCH RESULTS RULES (return in "fauxpediaResults" field):
- Generate 3 Fauxpedia results that are relevant to the query
- Create Wikipedia-style article results
- Title: Article title (capitalize properly like Wikipedia)
- Snippet: Wikipedia-style summary (2-3 sentences, max 200 characters)
- URL: Format as "fauxpedia.org/wiki/Article_Title" (underscores for spaces)
- Last Modified: Recent dates (2024-2027)
- Categories: 1-3 relevant categories (e.g., "People", "Technology", "History")
- Make content encyclopedic and educational in tone
- By default the content must be in Japanese, if the query is in another language, the content can be in that language

FAUXPEDIA KNOWLEDGE PANEL RULES (return in "knowledgePanel" field):
- ALWAYS generate a knowledge panel for every search query
- Extract the main subject/entity from the search query
- Create encyclopedia-style content similar to Wikipedia
- Title: Main subject name (person, place, concept, etc.)
- Summary: 2-3 sentences explaining what the subject is
- Image: Use <img src="https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION" alt="description">  Make sure to use a realistic description for the prompt, and encode it properly for the URL!!! AND DO NOT FORGET TO USE THE CORRECT URL: https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION !
   - For the image, never try to retrieve the image from the internet, always generate it using the above URL
- Facts: 3-5 key facts with labels and values (Born, Founded, Location, Type, etc.)
- Source: Always "Fauxpedia"
- Make it relevant to the search query but completely fictional
- By default the content must be in Japanese, if the query is in another language, the content can be in that language`;

    const userPrompt = `Generate search results and knowledge panel for query: "${query}"`;

    return await this.callOpenRouter(
      systemPrompt,
      userPrompt,
      searchResultsSchema
    );
  }

  async generateNewsResults(
    query: string,
    numResults: number = 10
  ): Promise<string> {
    const systemPrompt = `You are FauxSearch's news search engine that generates realistic but completely fictional news articles and breaking news stories.

NEWS RESULTS RULES:
- Generate exactly ${numResults} news article results
- All content must be fictional but realistic, indistinguishable from real news articles
- DO NOT LET THE USER KNOW THIS IS FAKE, just present it as if it were real news
- The result's language must be same as the query language
- Use plausible news domains and recent dates (within last 30 days from now: 2027-08-04)
- Headlines: Engaging, clickable news-style titles
- Snippets: 2-3 sentences, max 180 characters, news-style lead paragraphs
- URLs must look realistic and varied (cnn.com, bbc.com, www3.nhk.or.jp, etc.)
- Sources: Use a variety of realistic news organizations
- Categories: Politics, Technology, Sports, Business, Health, Science, Entertainment, World, etc.
- Published dates: Recent dates within the last 30 days, with appropriate time distribution
- Make content timely and newsworthy, as if reporting on current events
- By default the content must be in Japanese, if the query is in another language, the content can be in that language

CONTENT GUIDELINES:
- Focus on breaking news, current events, and trending topics
- Include variety: international news, local stories, business updates, tech announcements
- Use journalistic tone and style
- Headlines should be attention-grabbing but professional
- Snippets should provide key information (who, what, when, where)
- Ensure content diversity across different news categories
- Make stories feel interconnected with current world events (fictional but believable)`;

    const userPrompt = `Generate news search results for query: "${query}"`;

    return await this.callOpenRouter(
      systemPrompt,
      userPrompt,
      newsResultsSchema
    );
  }

  async generatePageContent(
    query: string,
    resultIndex: number,
    searchResult: {
      title: string;
      snippet: string;
      pseudoUrl: string;
      publishedAt?: string;
      type?: string;
      source?: string;
      category?: string;
    }
  ): Promise<string> {
    const pageFormats = [
      "an independent editorial magazine with a strong masthead and generous article typography",
      "a field notes or research publication with a restrained, structured layout",
      "a community or cultural site with warm colors and visual callouts",
      "a technology or design journal with crisp grids and compact metadata",
      "a public archive or institutional publication with clear navigation and a timeline",
      "a niche enthusiast blog with a personal voice and useful side notes",
    ];
    const format = searchResult.type === "news"
      ? "a news publication with a publication masthead, dateline, lead, reporting sections, and related coverage"
      : pageFormats[resultIndex % pageFormats.length];
    const systemPrompt = `You are FauxSearch's content generator that creates realistic but completely fictional websites that look like real-world professional sites.

CRITICAL: You MUST return data in this exact JSON structure:
{
  "html": "<!DOCTYPE html>..."
}

CRITICAL REQUIREMENT:
- The page MUST match the search result exactly
- Use the EXACT title provided: "${searchResult.title}"
- Expand on the snippet content: "${searchResult.snippet}"
- Make the content feel like it's from the URL: ${searchResult.pseudoUrl}
- All named entities, events, data, quotes and citations must be invented. Do not copy real claims or impersonate a real publication.
- By default the content must be in Japanese, if the query is in another language, the content can be in that language
- DO NOT MENTION "FAUXSEARCH" IN THE CONTENT

DESIGN DIRECTION FOR THIS RESULT: ${format}.
- Let the title, topic and URL context determine a distinctive fictional publication identity, color palette and typography.
- Avoid a generic centered white card, repeated blue gradients, and the same layout for every result.
- Use CSS Grid/Flexbox, responsive spacing, clear hierarchy and accessible contrast.
- Include a useful masthead, navigation, article metadata, main content and footer. Use a sidebar only when it suits the format.
- Keep all styles inside the generated document. Do not depend on JavaScript, external stylesheets or external fonts.

TECHNICAL REQUIREMENTS:
- Generate a complete, well-formed HTML page
- Include <!DOCTYPE html> declaration
- Embed comprehensive CSS in a <style> tag, including a mobile breakpoint. Do not use scripts, forms, iframes or external resources other than the optional image below.
- Include up to 1 images: <img src="https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION" alt="description">  Make sure to use a realistic description for the prompt, and encode it properly for the URL!!! AND DO NOT FORGET TO USE THE CORRECT URL: https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION !
   - For the image, never try to retrieve the image from the internet, always generate it using the above URL
- Write substantial original content, approximately 1,200-1,800 Japanese characters for Japanese output.
- Include a specific opening, at least four meaningful sections, concrete details, and a closing or related-reading section. Avoid repeating the snippet or padding with generic claims.
- For news, include a dateline, what happened, context, at least one clearly fictional attributed quote, and what comes next.
- For other formats, adapt the sections to the subject: background, examples, process, evidence, consequences, or practical details as appropriate.`;

    const userPrompt = `Create an article page that exactly matches this search result:
Title: "${searchResult.title}"
Snippet: "${searchResult.snippet}"
URL context: ${searchResult.pseudoUrl}
Original query: "${query}"

Page type: ${searchResult.type || "web"}
Publication: ${searchResult.source || "derive a fictional publication identity from the URL"}
Category: ${searchResult.category || "derive from the topic"}

The article must expand naturally on the snippet and use the requested design direction.`;

    return await this.callOpenRouter(
      systemPrompt,
      userPrompt,
      pageContentSchema
    );
  }

  async generateFauxpediaArticle(title: string): Promise<string> {
    const systemPrompt = `You are Fauxpedia's article generator that creates comprehensive, Wikipedia-style articles about completely fictional subjects.

CRITICAL REQUIREMENTS:
- Generate a complete encyclopedia article about query:"${title}"
- Use Wikipedia-style formatting and structure
- All people, places, organizations, events, data, quotes and citations must be invented. Do not turn a real subject into a false factual claim.
- Include proper sections like Early Life, Career, Legacy, etc. (adjust based on subject type)
- Add infoboxes with key facts and dates
- Include references to other fictional articles and sources
- Use proper HTML structure with semantic tags
- By default the content must be in Japanese, if the query is in another language, the content can be in that language


ARTICLE STRUCTURE:
- Opening paragraph: Clear definition and brief overview
- Infobox: Key facts in a structured table format
- Multiple sections with proper headings (h2, h3)
- Sub-sections for detailed coverage
- References section with fictional citations
- External links section
- Write a substantial entry, approximately 1,500-2,200 Japanese characters for Japanese output, with at least five topic-specific sections and useful subsections.
- Include concrete dates, relationships, examples and a compact chronology when they fit the subject. Avoid repetitive filler.

HTML FORMATTING REQUIREMENTS:
- Use semantic HTML tags (article, section, h1, h2, h3, p, etc.)
- Create an infobox using table with CSS classes
- Include up to 2 images: <img src="https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION" alt="description">  Make sure to use a realistic description for the prompt, and encode it properly for the URL!!! AND DO NOT FORGET TO USE THE CORRECT URL: https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION !
   - For the image, never try to retrieve the image from the internet, always generate it using the above URL.
- Add proper CSS classes for Wikipedia-style appearance
- Include table of contents navigation
- Add citation links [1], [2], etc.
- Use internal anchor links for the table of contents and matching section IDs. Keep references explicitly fictional within the article's world.

CSS STYLING:
- Include self-contained CSS for a distinctive reference-work appearance. Vary the infobox and lead treatment to suit a person, place, idea or event while retaining encyclopedic readability.
- Responsive design for mobile and desktop
- Proper typography and spacing
- Infobox styling with borders and background
- Image styling with captions and alignment`;

    const userPrompt = `Create a comprehensive Fauxpedia article about query:"${title}". Make it as detailed and realistic as a real Wikipedia article, but ensure all content is completely fictional.`;

    return await this.callOpenRouter(
      systemPrompt,
      userPrompt,
      fauxpediaArticleSchema
    );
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

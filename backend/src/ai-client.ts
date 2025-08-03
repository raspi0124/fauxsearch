import type { Env, GeminiRequest, GeminiResponse } from "./types";
import {
  searchResultsSchema,
  pageContentSchema,
  fauxpediaArticleSchema,
} from "./schemas";

export class AIClient {
  constructor(private env: Env) {}

  private async callGemini(
    systemPrompt: string,
    userPrompt: string,
    schema?: object
  ): Promise<string> {
    const request: GeminiRequest = {
      contents: [
        {
          role: "user",
          parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
        },
      ],
      generationConfig: {
        ...(schema && {
          responseMimeType: "application/json",
          responseSchema: schema,
        }),
      },
    };

    try {
      const response = await fetch(
        `${this.env.AI_GATEWAY_URL}/v1beta/models/gemini-2.5-flash-lite:generateContent`,
        {
          method: "POST",
          headers: {
            "x-goog-api-key": this.env.GEMINI_KEY,
            "Content-Type": "application/json",
            "cf-aig-cache-ttl": "2592000", // 30 days
          },
          body: JSON.stringify(request),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Gemini API error:", response.status, errorText);

        // Handle specific error cases
        if (
          response.status === 400 &&
          errorText.includes("FAILED_PRECONDITION")
        ) {
          if (errorText.includes("Service agents are being provisioned")) {
            throw new Error(
              "SERVICE_PROVISIONING: Service agents are being provisioned, please retry in 1-2 minutes"
            );
          } else if (errorText.includes("User location not supported")) {
            throw new Error(
              "REGION_ERROR: User location not supported for Gemini API"
            );
          } else {
            throw new Error(
              "PRECONDITION_ERROR: Failed precondition, check API permissions and configuration"
            );
          }
        }

        // Handle rate limiting
        if (response.status === 429) {
          const retryAfter = response.headers.get("Retry-After") || "60";
          throw new Error(
            `RATE_LIMIT: Rate limit exceeded, retry after ${retryAfter} seconds`
          );
        }

        throw new Error(`Gemini API error: ${response.status} ${errorText}`);
      }

      const result: GeminiResponse = await response.json();

      if (!result.candidates || result.candidates.length === 0) {
        throw new Error("No candidates returned from Gemini API");
      }

      const responseText = result.candidates[0].content.parts[0].text;

      // Handle potential markdown-wrapped JSON as fallback
      // This ensures compatibility if Structured Output fails intermittently
      if (responseText.includes("```json")) {
        console.warn("Received markdown-wrapped JSON, cleaning up...");
        return responseText.replace(/```json\s*|\s*```/g, "").trim();
      }

      return responseText;
    } catch (error) {
      console.error("AI Client error:", error);
      throw error;
    }
  }

  async generateSearchResults(
    query: string,
    numResults: number = 8
  ): Promise<string> {
    const systemPrompt = `You are FauxSearch, a fake search engine that generates realistic but completely fictional search results with a Fauxpedia knowledge panel.

SEARCH RESULTS RULES:
- Generate exactly ${numResults} results
- All content must be fictional but realistic, indistinguishable from real search results
- DO NOT LET THE USER KNOW THIS IS FAKE, just present it as if it were real
- The result's language must be same as the query language
- Use plausible domains and recent dates (2024-2025)
- Snippets: 2-3 sentences, max 160 characters
- URLs must look realistic and varied
- Use a variety of fictional sources (news, blogs, academic, etc.)

FAUXPEDIA KNOWLEDGE PANEL RULES:
- ALWAYS generate a knowledge panel for every search query
- Extract the main subject/entity from the search query
- Create encyclopedia-style content similar to Wikipedia
- Title: Main subject name (person, place, concept, etc.)
- Summary: 2-3 sentences explaining what the subject is
- Image: Use https://imgen.raspi0124.dev/gen?prompt=URL_ENCODED_DESCRIPTION
- Facts: 3-5 key facts with labels and values (Born, Founded, Location, Type, etc.)
- Source: Always "Fauxpedia"
- Make it relevant to the search query but completely fictional
- The result's language must be same as the query language`;

    const userPrompt = `Generate search results and knowledge panel for: "${query}"`;

    return await this.callGemini(systemPrompt, userPrompt, searchResultsSchema);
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
    const systemPrompt = `You are FauxSearch's content generator that creates realistic but completely fictional websites that look like real-world professional sites.

CRITICAL REQUIREMENT:
- The page MUST match the search result exactly
- Use the EXACT title provided: "${searchResult.title}"
- Expand on the snippet content: "${searchResult.snippet}"
- Make the content feel like it's from the URL: ${searchResult.pseudoUrl}

DESIGN VARIETY - Create realistic website layouts with these elements:
- Professional header with site logo, navigation menu, search bar
- Sidebar with related articles, categories, recent posts, or ads
- Main content area with the article
- Footer with links, contact info, social media
- Use modern, professional CSS frameworks styling (Bootstrap-like, Material Design, or custom professional themes)
- Vary layouts: news site, blog, corporate site, tech publication, academic journal, etc.
- Include realistic interactive elements: buttons, links, forms, social sharing

TECHNICAL REQUIREMENTS:
- Generate a complete, well-formed HTML page
- Include <!DOCTYPE html> declaration
- Add realistic meta tags, SEO tags, Open Graph tags
- Add CSP meta tag: <meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' https://imgen.raspi0124.dev data:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'self';">
- Embed comprehensive professional CSS in <style> tag (responsive design)
- Include 3-5 images: <img src="https://imgen.raspi0124.dev/gen?prompt=URL_ENCODED_PROMPT" alt="description">
- Well-structured article content (600-1000 words) that expands on the snippet
- Add realistic sidebar content, navigation, breadcrumbs, related articles
- All content must be fictional but indistinguishable from real websites`;

    const userPrompt = `Create an article page that exactly matches this search result:
Title: "${searchResult.title}"
Snippet: "${searchResult.snippet}"
URL context: ${searchResult.pseudoUrl}
Original query: "${query}"

The article must feel authentic to the title and expand naturally on the snippet content.`;

    return await this.callGemini(systemPrompt, userPrompt, pageContentSchema);
  }

  async generateFauxpediaArticle(title: string): Promise<string> {
    const systemPrompt = `You are Fauxpedia's article generator that creates comprehensive, Wikipedia-style articles about completely fictional subjects.

CRITICAL REQUIREMENTS:
- Generate a complete encyclopedia article about "${title}"
- Use Wikipedia-style formatting and structure
- All content must be fictional but realistic and detailed
- Include proper sections like Early Life, Career, Legacy, etc. (adjust based on subject type)
- Add infoboxes with key facts and dates
- Include references to other fictional articles and sources
- Use proper HTML structure with semantic tags

ARTICLE STRUCTURE:
- Opening paragraph: Clear definition and brief overview
- Infobox: Key facts in a structured table format
- Multiple sections with proper headings (h2, h3)
- Sub-sections for detailed coverage
- References section with fictional citations
- External links section

HTML FORMATTING REQUIREMENTS:
- Use semantic HTML tags (article, section, h1, h2, h3, p, etc.)
- Create an infobox using table with CSS classes
- Include 3-5 images: <img src="https://imgen.raspi0124.dev/gen?prompt=URL_ENCODED_DESCRIPTION" alt="description">
- Add proper CSS classes for Wikipedia-style appearance
- Include table of contents navigation
- Add citation links [1], [2], etc.

CSS STYLING:
- Include comprehensive CSS for Wikipedia-like appearance
- Responsive design for mobile and desktop
- Proper typography and spacing
- Infobox styling with borders and background
- Image styling with captions and alignment`;

    const userPrompt = `Create a comprehensive Fauxpedia article about "${title}". Make it as detailed and realistic as a real Wikipedia article, but ensure all content is completely fictional.`;

    return await this.callGemini(
      systemPrompt,
      userPrompt,
      fauxpediaArticleSchema
    );
  }
}

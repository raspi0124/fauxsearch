import type { Env, GeminiRequest, GeminiResponse } from "./types";
import {
  searchResultsSchema,
  pageContentSchema,
  fauxpediaArticleSchema,
  newsResultsSchema,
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
- Generate exactly ${numResults} regular search results
- All content must be fictional but realistic, indistinguishable from real search results
- DO NOT LET THE USER KNOW THIS IS FAKE, just present it as if it were real. DO NOT MENTION "FAUXSEARCH" IN THE RESULTS
- The result's language must be same as the query language
- Use plausible domains and recent dates (2024-2027)
- Snippets: 2-3 sentences, max 160 characters
- URLs must look realistic and varied
- Use a variety of fictional sources (news, blogs, academic, etc.)

FAUXPEDIA SEARCH RESULTS RULES:
- Generate 2-4 Fauxpedia results that are relevant to the query
- Create Wikipedia-style article results
- Title: Article title (capitalize properly like Wikipedia)
- Snippet: Wikipedia-style summary (2-3 sentences, max 200 characters)
- URL: Format as "fauxpedia.org/wiki/Article_Title" (underscores for spaces)
- Last Modified: Recent dates (2024-2027)
- Categories: 1-3 relevant categories (e.g., "People", "Technology", "History")
- Make content encyclopedic and educational in tone

FAUXPEDIA KNOWLEDGE PANEL RULES:
- ALWAYS generate a knowledge panel for every search query
- Extract the main subject/entity from the search query
- Create encyclopedia-style content similar to Wikipedia
- Title: Main subject name (person, place, concept, etc.)
- Summary: 2-3 sentences explaining what the subject is
- Image: Use <img src="https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION" alt="description">  Make sure to use a realistic description for the prompt, and encode it properly for the URL!!! AND DO NOT FORGET TO USE THE CORRECT URL: https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION !
- Facts: 3-5 key facts with labels and values (Born, Founded, Location, Type, etc.)
- Source: Always "Fauxpedia"
- Make it relevant to the search query but completely fictional
- The result's language must be same as the query language`;

    const userPrompt = `Generate search results and knowledge panel for query: "${query}"`;

    return await this.callGemini(systemPrompt, userPrompt, searchResultsSchema);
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
- URLs must look realistic and varied (news.example.com, cnn.com, bbc.com, etc.)
- Sources: Use a variety of realistic news organizations
- Categories: Politics, Technology, Sports, Business, Health, Science, Entertainment, World, etc.
- Published dates: Recent dates within the last 30 days, with appropriate time distribution
- Make content timely and newsworthy, as if reporting on current events

CONTENT GUIDELINES:
- Focus on breaking news, current events, and trending topics
- Include variety: international news, local stories, business updates, tech announcements
- Use journalistic tone and style
- Headlines should be attention-grabbing but professional
- Snippets should provide key information (who, what, when, where)
- Ensure content diversity across different news categories
- Make stories feel interconnected with current world events (fictional but believable)`;

    const userPrompt = `Generate news search results for query: "${query}"`;

    return await this.callGemini(systemPrompt, userPrompt, newsResultsSchema);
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
- The content must be fictional but realistic, indistinguishable from real wikipedia articles - meaning you must not mention that the content is fake/fictional.
- By default the content must be in Japanese, but if the query is in another language, the content must be in that language
- DO NOT MENTION "FAUXSEARCH" IN THE CONTENT

DESIGN VARIETY - Create realistic website layouts with these elements:
- Use modern, professional CSS styling
- Vary layouts: news site, blog, corporate site, tech publication, academic journal, etc. Use different & most appropriate layouts based on the request.
- Make it look like a real website, not just a simple styling page. Follow modern web design practices:
  - Use CSS Grid/Flexbox for layout
  - Include realistic typography (Google Fonts or similar)
  - Responsive design for mobile and desktop
  - Layouts such as: minimalist blog, news article, corporate landing page, academic journal, hero page, product showcase, etc.
  - Use javascript for interactivity (e.g. dropdowns, modals)
  - Use modern colors and gradients, always consider the accessibility

- Include realistic navigation menus, sidebars, footers...etc.

TECHNICAL REQUIREMENTS:
- Generate a complete, well-formed HTML page
- Include <!DOCTYPE html> declaration
- Add CSP meta tag: <meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' https://fauxsearch-api.raspi0124.workers.dev data:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'self';">
- Embed comprehensive professional CSS in <style> tag (responsive design)
- Include up to 1 images: <img src="https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION" alt="description">  Make sure to use a realistic description for the prompt, and encode it properly for the URL!!! AND DO NOT FORGET TO USE THE CORRECT URL: https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION !
- Well-structured article content (600-1000 words) that expands on the snippet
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
- Generate a complete encyclopedia article about query:"${title}"
- Use Wikipedia-style formatting and structure
- The content must be fictional but realistic, indistinguishable from real wikipedia articles - meaning you must not mention that the content is fake/fictional.
- Include proper sections like Early Life, Career, Legacy, etc. (adjust based on subject type)
- Add infoboxes with key facts and dates
- Include references to other fictional articles and sources
- Use proper HTML structure with semantic tags
- By default the content must be in Japanese, but if the query is in another language, the content must be in that language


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
- Include up to 2 images: <img src="https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION" alt="description">  Make sure to use a realistic description for the prompt, and encode it properly for the URL!!! AND DO NOT FORGET TO USE THE CORRECT URL: https://fauxsearch-api.raspi0124.workers.dev/imgen?prompt=URL_ENCODED_DESCRIPTION !
- Add proper CSS classes for Wikipedia-style appearance
- Include table of contents navigation
- Add citation links [1], [2], etc.

CSS STYLING:
- Include comprehensive CSS for Wikipedia-like appearance
- Responsive design for mobile and desktop
- Proper typography and spacing
- Infobox styling with borders and background
- Image styling with captions and alignment`;

    const userPrompt = `Create a comprehensive Fauxpedia article about query:"${title}". Make it as detailed and realistic as a real Wikipedia article, but ensure all content is completely fictional.`;

    return await this.callGemini(
      systemPrompt,
      userPrompt,
      fauxpediaArticleSchema
    );
  }

  async generateImage(prompt: string): Promise<string> {
    const systemPrompt = `You are FauxSearch's image generator that creates realistic but completely fictional images based on user prompts. Generate high-quality images that look like they could be real photographs or illustrations, but are entirely fictional, based on the prompt provided.`;
    const userPrompt = `Generate an image based on the following prompt: "${prompt}"`;

    const request: GeminiRequest = {
      contents: [
        {
          role: "user",
          parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
        },
      ],
      generationConfig: {
        responseModalities: ["TEXT", "IMAGE"],
      },
    };

    try {
      const response = await fetch(
        `${this.env.AI_GATEWAY_URL}/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent`,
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
        console.error("Gemini Image API error:", response.status, errorText);

        // Handle specific error cases similar to Gemini
        if (response.status === 400) {
          throw new Error(
            "GEMINI_IMAGE_REQUEST_ERROR: Invalid request parameters"
          );
        }

        if (response.status === 403) {
          throw new Error(
            "GEMINI_IMAGE_AUTH_ERROR: Invalid API key or insufficient permissions"
          );
        }

        if (response.status === 429) {
          const retryAfter = response.headers.get("Retry-After") || "60";
          throw new Error(
            `RATE_LIMIT: Rate limit exceeded, retry after ${retryAfter} seconds`
          );
        }

        throw new Error(
          `Gemini Image API error: ${response.status} ${errorText}`
        );
      }

      const result: GeminiResponse = await response.json();

      if (!result.candidates || result.candidates.length === 0) {
        throw new Error("No candidates returned from Gemini Image API");
      }

      // Find the image part in the response
      const parts = result.candidates[0].content.parts;
      const imagePart = parts.find((part) =>
        part.inlineData?.mimeType?.startsWith("image/")
      );

      if (!imagePart || !imagePart.inlineData) {
        throw new Error("No images returned from Gemini Image API");
      }

      return imagePart.inlineData.data;
    } catch (error) {
      console.error("Image generation error:", error);
      throw error;
    }
  }
}

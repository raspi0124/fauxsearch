import { Hono } from 'hono';
import { AIClient } from './ai-client';
import type { AppVariables, Env } from './types';

function isTextGenerationServiceError(message: string): boolean {
  return message.includes('OpenRouter API error') || message.includes('OPENROUTER_');
}

// Process HTML content to replace external links with FauxSearch internal links
function processHtmlLinks(html: string, pageContext?: { title?: string; snippet?: string; query?: string }): string {
  console.log('🔄 Processing HTML links on backend, input length:', html.length);
  
  if (!html || html.length < 100) {
    console.log('⚠️ HTML too short, skipping link processing');
    return html;
  }
  
  try {
    // Simple regex approach to replace external links
    // Match <a href="external_url">text</a> where external_url doesn't start with / or # or contain fauxpedia or localhost
    const linkRegex = /<a\s+([^>]*\s+)?href="([^"]+)"([^>]*)>(.*?)<\/a>/gi;
    
    const processedHtml = html.replace(linkRegex, (match, beforeHref, href, afterHref, linkText) => {
      // Keep in-document anchors and already internal links intact.
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.includes('localhost') || href.startsWith('/page/') || href.startsWith('/fauxpedia/')) {
        return match; // Return original link unchanged
      }
      
      console.log('🔗 Processing external link:', href, '-> text:', linkText.trim());
      
      const cleanLinkText = linkText.replace(/<[^>]*>/g, '').trim() || 'Related Article';
      
      // Generate synthetic search result data with context from the current page
      const contextualSnippet = pageContext?.title && pageContext?.snippet 
        ? `Related to "${pageContext.title}": Explore detailed information about ${cleanLinkText}. This content builds upon the concepts discussed in the current article about ${pageContext.title.toLowerCase()}.`
        : `Explore comprehensive information about ${cleanLinkText}. Learn more about this topic and discover related insights.`;
      
      const syntheticResult = {
        title: cleanLinkText,
        snippet: contextualSnippet,
        pseudoUrl: href,
        publishedAt: new Date().toISOString()
      };
      
      // Create page data for the new link with inherited context
      const newPageData = {
        query: pageContext?.query || cleanLinkText,
        idx: 0,
        title: syntheticResult.title,
        snippet: syntheticResult.snippet,
        pseudoUrl: syntheticResult.pseudoUrl,
        publishedAt: syntheticResult.publishedAt,
        related: true
      };
      
      // Encode the data and create FauxSearch internal link (using URL encoding for Unicode support)
      const jsonString = JSON.stringify(newPageData);
      const urlEncodedData = encodeURIComponent(jsonString);
      const newHref = `/page/${urlEncodedData}`;
      
      console.log('🚀 Replacing link:', href, '->', newHref);
      
      // Return the modified link
      return `<a ${beforeHref || ''}href="${newHref}"${afterHref || ''}>${linkText}</a>`;
    });
    
    console.log('✅ HTML link processing completed, output length:', processedHtml.length);
    return processedHtml;
    
  } catch (error) {
    console.error('❌ Error processing HTML links:', error);
    return html; // Return original HTML if processing fails
  }
}

const routes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

// Health check
routes.get('/health', (c) => {
  return c.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'FauxSearch API'
  });
});

// Search endpoint
routes.post('/search', async (c) => {
  try {
    const body = await c.req.json();
    const { query, n = 8 } = body;
    
    if (!query || typeof query !== 'string') {
      return c.json({ error: 'Query parameter is required' }, 400);
    }
    
    if (query.trim().length === 0) {
      return c.json({ error: 'Query cannot be empty' }, 400);
    }
    
    if (n < 1 || n > 10) {
      return c.json({ error: 'Number of results must be between 1 and 10' }, 400);
    }
    
    const aiClient = new AIClient(c.env);
    const resultJson = await aiClient.generateSearchResults(query.trim(), n);
    
    try {
      const results = JSON.parse(resultJson);
      return c.json(results);
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      console.error('AI Response:', resultJson);
      return c.json({ error: 'Failed to generate search results' }, 500);
    }
    
  } catch (error) {
    console.error('Search endpoint error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('REGION_ERROR')) {
        return c.json({ 
          error: 'Service temporarily unavailable in your region',
          retry: true 
        }, 503);
      }
      
      if (error.message.includes('SERVICE_PROVISIONING')) {
        return c.json({ 
          error: 'AI service is initializing, please retry in 1-2 minutes',
          retry: true,
          retryAfter: 120
        }, 503);
      }
      
      if (error.message.includes('RATE_LIMIT')) {
        const retryMatch = error.message.match(/retry after (\d+) seconds/);
        const retryAfter = retryMatch ? parseInt(retryMatch[1]) : 60;
        return c.json({ 
          error: 'Rate limit exceeded',
          retry: true,
          retryAfter
        }, 429);
      }
      
      if (error.message.includes('PRECONDITION_ERROR')) {
        return c.json({ 
          error: 'API configuration error, please contact support',
          retry: false 
        }, 500);
      }
      
      if (isTextGenerationServiceError(error.message)) {
        return c.json({ 
          error: 'AI service temporarily unavailable',
          retry: true 
        }, 503);
      }
    }
    
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// News search endpoint
routes.post('/news', async (c) => {
  try {
    const body = await c.req.json();
    const { query, n = 10 } = body;
    
    if (!query || typeof query !== 'string') {
      return c.json({ error: 'Query parameter is required' }, 400);
    }
    
    if (query.trim().length === 0) {
      return c.json({ error: 'Query cannot be empty' }, 400);
    }
    
    if (n < 1 || n > 15) {
      return c.json({ error: 'Number of results must be between 1 and 15' }, 400);
    }
    
    const aiClient = new AIClient(c.env);
    const resultJson = await aiClient.generateNewsResults(query.trim(), n);
    
    try {
      const results = JSON.parse(resultJson);
      return c.json(results);
    } catch (parseError) {
      console.error('Failed to parse news AI response as JSON:', parseError);
      console.error('News AI Response:', resultJson);
      return c.json({ error: 'Failed to generate news results' }, 500);
    }
    
  } catch (error) {
    console.error('News endpoint error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('REGION_ERROR')) {
        return c.json({ 
          error: 'Service temporarily unavailable in your region',
          retry: true 
        }, 503);
      }
      
      if (error.message.includes('SERVICE_PROVISIONING')) {
        return c.json({ 
          error: 'AI service is initializing, please retry in 1-2 minutes',
          retry: true,
          retryAfter: 120
        }, 503);
      }
      
      if (error.message.includes('RATE_LIMIT')) {
        const retryMatch = error.message.match(/retry after (\d+) seconds/);
        const retryAfter = retryMatch ? parseInt(retryMatch[1]) : 60;
        return c.json({ 
          error: 'Rate limit exceeded',
          retry: true,
          retryAfter
        }, 429);
      }
      
      if (error.message.includes('PRECONDITION_ERROR')) {
        return c.json({ 
          error: 'API configuration error, please contact support',
          retry: false 
        }, 500);
      }
      
      if (isTextGenerationServiceError(error.message)) {
        return c.json({ 
          error: 'AI service temporarily unavailable',
          retry: true 
        }, 503);
      }
    }
    
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Page content endpoint
routes.get('/page', async (c) => {
  try {
    const dataParam = c.req.query('data');
    
    if (!dataParam) {
      return c.json({ error: 'Data parameter is required' }, 400);
    }
    
    // Decode URL-encoded JSON
    let decodedData;
    try {
      const decodedString = decodeURIComponent(dataParam);
      decodedData = JSON.parse(decodedString);
    } catch (decodeError) {
      return c.json({ error: 'Invalid data parameter - must be valid URL-encoded JSON' }, 400);
    }
    
    const { query, idx, title, snippet, pseudoUrl, publishedAt, type, source, category, related } = decodedData;
    
    if (!query || typeof query !== 'string') {
      return c.json({ error: 'Query parameter is required in data' }, 400);
    }
    
    if (typeof idx !== 'number' || idx < 0 || idx > 9) {
      return c.json({ error: 'Index must be a number between 0 and 9 in data' }, 400);
    }
    
    if (!title || !snippet || !pseudoUrl) {
      return c.json({ error: 'Title, snippet, and pseudoUrl are required in data' }, 400);
    }
    
    const searchResult = { title, snippet, pseudoUrl, publishedAt, type, source, category, related: related === true };
    const aiClient = new AIClient(c.env);
    const pageJson = await aiClient.generatePageContent(query.trim(), idx, searchResult);
    
    try {
      const pageData = JSON.parse(pageJson);
      
      // Process HTML links to replace external links with FauxSearch internal links
      if (pageData.html && typeof pageData.html === 'string') {
        console.log('🔄 Processing HTML links for page content');
        const pageContext = {
          title: searchResult.title,
          snippet: searchResult.snippet,
          query: query.trim()
        };
        pageData.html = processHtmlLinks(pageData.html, pageContext);
      }
      
      return c.json(pageData);
    } catch (parseError) {
      console.error('Failed to parse page response as JSON:', parseError);
      console.error('Page Response:', pageJson);
      return c.json({ error: 'Failed to generate page content' }, 500);
    }
    
  } catch (error) {
    console.error('Page endpoint error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('REGION_ERROR')) {
        return c.json({ 
          error: 'Service temporarily unavailable in your region',
          retry: true 
        }, 503);
      }
      
      if (error.message.includes('SERVICE_PROVISIONING')) {
        return c.json({ 
          error: 'AI service is initializing, please retry in 1-2 minutes',
          retry: true,
          retryAfter: 120
        }, 503);
      }
      
      if (error.message.includes('RATE_LIMIT')) {
        const retryMatch = error.message.match(/retry after (\d+) seconds/);
        const retryAfter = retryMatch ? parseInt(retryMatch[1]) : 60;
        return c.json({ 
          error: 'Rate limit exceeded',
          retry: true,
          retryAfter
        }, 429);
      }
      
      if (error.message.includes('PRECONDITION_ERROR')) {
        return c.json({ 
          error: 'API configuration error, please contact support',
          retry: false 
        }, 500);
      }
      
      if (isTextGenerationServiceError(error.message)) {
        return c.json({ 
          error: 'AI service temporarily unavailable',
          retry: true 
        }, 503);
      }
    }
    
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Fauxpedia article endpoint
routes.get('/fauxpedia/:title', async (c) => {
  try {
    const title = c.req.param('title');
    
    if (!title || typeof title !== 'string') {
      return c.json({ error: 'Article title is required' }, 400);
    }
    
    if (title.trim().length === 0) {
      return c.json({ error: 'Article title cannot be empty' }, 400);
    }
    
    // Decode URL encoding and replace underscores with spaces
    const decodedTitle = decodeURIComponent(title).replace(/_/g, ' ');
    
    const aiClient = new AIClient(c.env);
    const articleJson = await aiClient.generateFauxpediaArticle(decodedTitle);
    
    try {
      const articleData = JSON.parse(articleJson);
      
      // Process HTML links to replace external links with FauxSearch internal links
      if (articleData.html && typeof articleData.html === 'string') {
        console.log('🔄 Processing HTML links for Fauxpedia article');
        const pageContext = {
          title: articleData.title || decodedTitle,
          snippet: `Fauxpedia article about ${decodedTitle}`,
          query: decodedTitle
        };
        articleData.html = processHtmlLinks(articleData.html, pageContext);
      }
      
      return c.json(articleData);
    } catch (parseError) {
      console.error('Failed to parse Fauxpedia response as JSON:', parseError);
      console.error('Fauxpedia Response:', articleJson);
      return c.json({ error: 'Failed to generate Fauxpedia article' }, 500);
    }
    
  } catch (error) {
    console.error('Fauxpedia endpoint error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('REGION_ERROR')) {
        return c.json({ 
          error: 'Service temporarily unavailable in your region',
          retry: true 
        }, 503);
      }
      
      if (error.message.includes('SERVICE_PROVISIONING')) {
        return c.json({ 
          error: 'AI service is initializing, please retry in 1-2 minutes',
          retry: true,
          retryAfter: 120
        }, 503);
      }
      
      if (error.message.includes('RATE_LIMIT')) {
        const retryMatch = error.message.match(/retry after (\d+) seconds/);
        const retryAfter = retryMatch ? parseInt(retryMatch[1]) : 60;
        return c.json({ 
          error: 'Rate limit exceeded',
          retry: true,
          retryAfter
        }, 429);
      }
      
      if (error.message.includes('PRECONDITION_ERROR')) {
        return c.json({ 
          error: 'API configuration error, please contact support',
          retry: false 
        }, 500);
      }
      
      if (isTextGenerationServiceError(error.message)) {
        return c.json({ 
          error: 'AI service temporarily unavailable',
          retry: true 
        }, 503);
      }
    }
    
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Image generation endpoint
routes.get('/imgen', async (c) => {
  try {
    const prompt = c.req.query('prompt');
    
    if (!prompt || typeof prompt !== 'string') {
      return c.json({ error: 'Prompt parameter is required' }, 400);
    }
    
    if (prompt.trim().length === 0) {
      return c.json({ error: 'Prompt cannot be empty' }, 400);
    }
    
    if (prompt.length > 1000) {
      return c.json({ error: 'Prompt too long (max 1000 characters)' }, 400);
    }
    
    const aiClient = new AIClient(c.env);
    const base64Image = await aiClient.generateImage(prompt.trim());
    
    // Convert base64 to binary and return as PNG
    const imageBuffer = Uint8Array.from(atob(base64Image), c => c.charCodeAt(0));
    
    return new Response(imageBuffer, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=86400', // Cache for 24 hours
        'Access-Control-Allow-Origin': '*',
      },
    });
    
  } catch (error) {
    console.error('Image generation endpoint error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('IMAGEN_AUTH_ERROR')) {
        return c.json({ 
          error: 'Authentication failed for image generation service',
          retry: false 
        }, 403);
      }
      
      if (error.message.includes('IMAGEN_REQUEST_ERROR')) {
        return c.json({ 
          error: 'Invalid image generation request',
          retry: false 
        }, 400);
      }
      
      if (error.message.includes('RATE_LIMIT')) {
        const retryMatch = error.message.match(/retry after (\d+) seconds/);
        const retryAfter = retryMatch ? parseInt(retryMatch[1]) : 60;
        return c.json({ 
          error: 'Rate limit exceeded',
          retry: true,
          retryAfter
        }, 429);
      }
      
      if (error.message.includes('Imagen API error')) {
        return c.json({ 
          error: 'Image generation service temporarily unavailable',
          retry: true 
        }, 503);
      }
    }
    
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Handle OPTIONS for CORS
routes.options('/*', (c) => {
  return new Response(null, { status: 204 });
});

export default routes;

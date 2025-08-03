// JSON Schemas for Structured Output

export const searchResultsSchema = {
  type: "object",
  properties: {
    results: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "Realistic article title"
          },
          snippet: {
            type: "string",
            description: "Brief description (2-3 sentences, max 160 characters)"
          },
          pseudoUrl: {
            type: "string",
            description: "Realistic URL like https://example.com/path"
          },
          publishedAt: {
            type: "string",
            description: "ISO datetime string (2024-2025)"
          }
        },
        required: ["title", "snippet", "pseudoUrl", "publishedAt"]
      }
    },
    fauxpediaResults: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "Fauxpedia article title"
          },
          snippet: {
            type: "string",
            description: "Wikipedia-style summary (2-3 sentences, max 200 characters)"
          },
          url: {
            type: "string",
            description: "Fauxpedia URL in format fauxpedia.org/wiki/Article_Title"
          },
          lastModified: {
            type: "string",
            description: "ISO datetime string for last edit (2024-2025)"
          },
          categories: {
            type: "array",
            items: {
              type: "string"
            },
            description: "Article categories (e.g., ['People', 'Technology'])"
          }
        },
        required: ["title", "snippet", "url", "lastModified", "categories"]
      }
    },
    knowledgePanel: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "Main subject title from Fauxpedia"
        },
        summary: {
          type: "string",
          description: "Brief encyclopedia-style summary (2-3 sentences)"
        },
        image: {
          type: "string",
          description: "Image URL for the knowledge panel"
        },
        facts: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: {
                type: "string",
                description: "Fact label (e.g., 'Born', 'Founded', 'Location')"
              },
              value: {
                type: "string",
                description: "Fact value"
              }
            },
            required: ["label", "value"]
          },
          description: "Key facts about the subject (3-5 items)"
        },
        source: {
          type: "string",
          description: "Always 'Fauxpedia'"
        }
      },
      required: ["title", "summary", "image", "facts", "source"]
    }
  },
  required: ["results", "fauxpediaResults", "knowledgePanel"]
};

export const pageContentSchema = {
  type: "object",
  properties: {
    html: {
      type: "string",
      description: "Complete HTML page content"
    }
  },
  required: ["html"]
};

export const fauxpediaArticleSchema = {
  type: "object",
  properties: {
    html: {
      type: "string",
      description: "Wikipedia-style article HTML content with proper formatting, sections, and infoboxes"
    }
  },
  required: ["html"]
};
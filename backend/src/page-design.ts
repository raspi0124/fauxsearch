export interface PageDesign {
  name: string;
  layout: string;
  visual: string;
  content: string;
}

// The first ten results of one search receive different briefs in a stable order.
export const webPageDesigns: PageDesign[] = [
  {
    name: 'editorial feature',
    layout: 'A bold masthead, wide opening feature and narrow reading column with one pull quote.',
    visual: 'Warm paper, ink, one strong accent, expressive serif headlines.',
    content: 'Build the story with a scene-setting lead, background, two specific developments and a reflective ending.',
  },
  {
    name: 'community bulletin',
    layout: 'A compact local header, notice board sections, a practical information rail and a clear footer.',
    visual: 'Friendly colors, restrained borders and small labels; avoid a magazine hero.',
    content: 'Include concrete places, dates or schedules where relevant, plus what readers can do next.',
  },
  {
    name: 'research brief',
    layout: 'A document-like page with abstract, numbered sections and a small evidence or methods table.',
    visual: 'Quiet monochrome palette, precise spacing and modest typographic hierarchy.',
    content: 'Separate the central claim, method or background, observations and limitations. Invent all data and sources.',
  },
  {
    name: 'practical guide',
    layout: 'A useful guide with a short contents list, step or chapter cards and an FAQ or checklist.',
    visual: 'High-contrast labels, generous white space and a clear utility accent.',
    content: 'Explain prerequisites, a sequence of concrete details and common questions without generic filler.',
  },
  {
    name: 'culture review',
    layout: 'An arts or culture page with a prominent title, captioned visual area and editorial side notes.',
    visual: 'An expressive but readable palette and asymmetrical grid.',
    content: 'Describe the subject in detail, add context and contrasting perspectives, then close with a specific takeaway.',
  },
  {
    name: 'public archive',
    layout: 'An archive record with catalog metadata, chronology and related records.',
    visual: 'Muted archival colors, rules, stamps or index labels, and compact information density.',
    content: 'Include provenance within the fictional world, dates and connections between records.',
  },
  {
    name: 'technology report',
    layout: 'A publication header, concise summary panel, modular sections and a comparison or specification table.',
    visual: 'Cool accent colors, crisp grid and monospaced micro labels; avoid neon gradients.',
    content: 'Explain how it works, a concrete example, tradeoffs and what might happen next.',
  },
  {
    name: 'field report',
    layout: 'A dispatch with location and date, observational opening, quote callout and a small context rail.',
    visual: 'Documentary typography, subtle map or route motif and restrained earthy colors.',
    content: 'Use specific observations, named fictional participants and consequences rather than abstract commentary.',
  },
  {
    name: 'product or service page',
    layout: 'A brand header, benefit-led opening, feature grid, detail section and compact FAQ.',
    visual: 'Distinctive brand color, clean product typography and clear calls to action.',
    content: 'If the topic is not a product, treat it as a project or service; give concrete features and constraints.',
  },
  {
    name: 'personal column',
    layout: 'A bylined longform page with a narrow column, margin notes and related reading.',
    visual: 'Intimate typography, minimal decoration and a single accent color.',
    content: 'Use a specific point of view, a vivid example, evidence within the fictional world and an earned conclusion.',
  },
];

export const newsPageDesigns: PageDesign[] = [
  {
    name: 'daily newspaper',
    layout: 'A newspaper masthead, dateline, strong lead and two-column article with a related-stories rail.',
    visual: 'Black and white with one restrained accent and compact serif headlines.',
    content: 'Report what happened, where and when, reactions, background and what follows.',
  },
  {
    name: 'local newsroom',
    layout: 'A regional masthead, place-led lead, key-facts box and a practical updates section.',
    visual: 'Approachable civic palette, clear section dividers and readable sans-serif body.',
    content: 'Focus on local effects, named fictional sources and concrete next steps.',
  },
  {
    name: 'analysis desk',
    layout: 'An analytical news page with a summary strip, context timeline and explanation sections.',
    visual: 'Quiet neutral palette, data-like labels and generous whitespace.',
    content: 'Distinguish the event from its background, interpretation and unresolved questions.',
  },
  {
    name: 'digital newswire',
    layout: 'A compact breaking-news header, timestamped updates and a short context sidebar.',
    visual: 'Sharp hierarchy, sparse color and concise cards; avoid a magazine layout.',
    content: 'Give a clear initial report, chronological updates and a concise next-step summary.',
  },
];

const hash = (value: string): number => {
  let result = 2166136261;
  for (const character of value) {
    result ^= character.codePointAt(0) || 0;
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
};

export function choosePageDesign(
  query: string,
  resultIndex: number,
  pseudoUrl: string,
  type?: string,
  related = false,
): PageDesign {
  const designs = type === 'news' ? newsPageDesigns : webPageDesigns;
  const seed = related ? pseudoUrl : query;
  const offset = hash(seed) % designs.length;
  return designs[(offset + (related ? 0 : resultIndex)) % designs.length];
}

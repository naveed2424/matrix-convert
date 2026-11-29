/**
 * fixpdf1 Search Engine & LLM Traffic Referral Routing Agent (https://fixpdf.org/)
 *
 * Resolves incoming organic search, OpenSearch (?q=...), and AI answer-engine
 * referral intents directly to matching fixpdf1 tool workspaces or engineering guides
 * while maintaining structured ItemList discovery signals on https://fixpdf.org/.
 */

import { ToolDefinition } from '../types';
import { BlogPost } from '../data/blogData';
import { searchTools } from '../utils/toolSearch';

export type ReferralSource =
  | 'chatgpt'
  | 'perplexity'
  | 'claude'
  | 'gemini'
  | 'google'
  | 'bing'
  | 'duckduckgo'
  | 'yahoo'
  | 'direct';

export interface ReferralIntentMatch {
  source: ReferralSource;
  query: string;
  targetType: 'tool' | 'blog' | 'directory';
  targetPath: string;
  matchedTool?: ToolDefinition;
  matchedPost?: BlogPost;
}

export function detectTrafficReferrer(rawReferrer: string): ReferralSource {
  const ref = (rawReferrer || '').toLowerCase();
  if (!ref) return 'direct';
  if (ref.includes('chatgpt.com') || ref.includes('chat.openai.com')) return 'chatgpt';
  if (ref.includes('perplexity.ai')) return 'perplexity';
  if (ref.includes('claude.ai')) return 'claude';
  if (ref.includes('gemini.google.com') || ref.includes('bard.google.com')) return 'gemini';
  if (ref.includes('google.')) return 'google';
  if (ref.includes('bing.com')) return 'bing';
  if (ref.includes('duckduckgo.com')) return 'duckduckgo';
  if (ref.includes('yahoo.')) return 'yahoo';
  return 'direct';
}

function scoreBlogMatch(query: string, post: BlogPost): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;

  const tokens = q.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((w) => w.length > 1);
  let score = 0;

  const title = post.title.toLowerCase();
  const primary = post.primaryKeyword.toLowerCase();
  const secondary = post.secondaryKeywords.join(' ').toLowerCase();
  const slug = post.slug.toLowerCase().replace(/-/g, ' ');

  if (primary === q || slug === q) score += 260;
  if (title.includes(q) || primary.includes(q)) score += 160;
  if (secondary.includes(q)) score += 120;

  const corpus = `${title} ${primary} ${secondary} ${slug} ${post.metaDescription.toLowerCase()}`;
  let hitCount = 0;
  for (const tok of tokens) {
    if (corpus.includes(tok)) {
      hitCount++;
      if (primary.includes(tok) || title.includes(tok)) {
        score += 24;
      } else {
        score += 10;
      }
    }
  }

  if (tokens.length > 0 && hitCount === tokens.length) {
    score += 55;
  }

  // Slight boost if user explicitly asks for guide/tutorial/how-to
  if (/\b(guide|tutorial|article|blog|explain|difference|vs|why)\b/.test(q)) {
    score += 45;
  }

  return score;
}

/**
 * Inspect URL search params (?q=, ?query=, ?intent=, ?search=, ?s=, ?utm_term=)
 * and resolve the highest-confidence fixpdf1 tool or guide destination.
 */
export function resolveReferralIntentRoute(
  tools: ToolDefinition[],
  posts: BlogPost[],
  directToolPaths: Set<string>,
  currentLang: string = 'en'
): ReferralIntentMatch | null {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const rawQuery =
    params.get('q') ||
    params.get('query') ||
    params.get('intent') ||
    params.get('search') ||
    params.get('s') ||
    params.get('utm_term') ||
    '';

  const query = rawQuery.trim();
  if (!query) return null;

  const source = detectTrafficReferrer(document.referrer || params.get('ref') || '');
  const toolMatches = searchTools(query, tools, currentLang);
  const topTool = toolMatches[0];

  // Evaluate top blog guide candidate
  let topPost: BlogPost | undefined;
  let bestBlogScore = 0;
  for (const post of posts) {
    const s = scoreBlogMatch(query, post);
    if (s > bestBlogScore) {
      bestBlogScore = s;
      topPost = post;
    }
  }

  const wantsArticle = /\b(guide|tutorial|article|blog|comparison|vs)\b/i.test(query);

  if (wantsArticle && topPost && bestBlogScore >= 120) {
    return {
      source,
      query,
      targetType: 'blog',
      targetPath: `/blog/${topPost.slug}`,
      matchedPost: topPost
    };
  }

  if (topTool) {
    const toolPath = directToolPaths.has(topTool.slug)
      ? `/${topTool.slug}`
      : `/tool/${topTool.slug}`;
    return {
      source,
      query,
      targetType: 'tool',
      targetPath: toolPath,
      matchedTool: topTool,
      matchedPost: topPost
    };
  }

  if (topPost && bestBlogScore >= 90) {
    return {
      source,
      query,
      targetType: 'blog',
      targetPath: `/blog/${topPost.slug}`,
      matchedPost: topPost
    };
  }

  return {
    source,
    query,
    targetType: 'directory',
    targetPath: '/tools'
  };
}

/**
 * Record organic search / LLM routing event cleanly when gtag is active.
 */
export function trackReferralIntent(match: ReferralIntentMatch) {
  if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
    (window as any).gtag('event', 'referral_intent_routed', {
      referral_source: match.source,
      intent_query: match.query.slice(0, 80),
      target_type: match.targetType,
      target_path: match.targetPath
    });
  }
}

/**
 * Keep structured ItemList Schema.org discovery metadata synced on home/directory routes
 * so Search Engines & LLM retrieval crawlers index canonical https://fixpdf.org/ destinations.
 */
export function syncDiscoveryItemListSchema(tools: ToolDefinition[], posts: BlogPost[]) {
  if (typeof document === 'undefined') return;
  const scriptId = 'mimage-discovery-itemlist';
  let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = scriptId;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }

  const featuredTools = tools.slice(0, 15).map((tool, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: tool.name,
    url: `https://fixpdf.org/tool/${tool.slug}`
  }));

  const latestGuides = posts.slice(0, 12).map((post, index) => ({
    '@type': 'ListItem',
    position: featuredTools.length + index + 1,
    name: post.title,
    url: `https://fixpdf.org/blog/${post.slug}`
  }));

  scriptEl.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'fixpdf1 Verified Browser Utilities & Technical Guides',
    url: 'https://fixpdf.org/',
    numberOfItems: tools.length + posts.length,
    itemListElement: [...featuredTools, ...latestGuides]
  });
}

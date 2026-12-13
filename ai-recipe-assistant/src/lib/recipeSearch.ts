export interface WebRecipeCandidate {
  title: string;
  url: string;
  description?: string;
}

export interface WebRecipeDetail {
  title: string;
  url: string;
  author?: string;
  ingredients: string[];
  instructions: string[];
  cookTime?: string;
  prepTime?: string;
}

const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8',
};

async function fetchWithTimeout(url: string, timeoutMs = 3500): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: REQUEST_HEADERS,
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function extractJsonLdBlocks(html: string): any[] {
  const results: any[] = [];
  const regex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      if (Array.isArray(parsed)) {
        results.push(...parsed);
      } else if (parsed && Array.isArray(parsed['@graph'])) {
        results.push(...parsed['@graph']);
      } else if (parsed) {
        results.push(parsed);
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }
  return results;
}

/**
 * Extract 2-3 clean ingredient keywords for search queries.
 */
export function buildSearchKeywords(selected: string[], freeText: string): string {
  const cleanedFree = freeText
    .replace(/[0-9半一二兩三四五六七八九十顆條片克公克湯匙茶匙大匙小匙杯碗盒罐少許適量約]/g, ' ')
    .split(/[、,，\s\n/]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 8);

  const combined = [...selected, ...cleanedFree];
  const unique = Array.from(new Set(combined)).slice(0, 3);
  return unique.join(' ');
}

/**
 * Search real recipes on iCook Taiwan via Schema.org JSON-LD.
 */
export async function searchRealRecipesOnWeb(
  query: string,
  limit = 4
): Promise<WebRecipeCandidate[]> {
  if (!query.trim()) return [];
  const searchUrl = `https://icook.tw/search/${encodeURIComponent(query.trim())}/`;
  const html = await fetchWithTimeout(searchUrl, 3500);
  if (!html) return [];

  const blocks = extractJsonLdBlocks(html);
  const itemList = blocks.find((b) => b['@type'] === 'ItemList' && Array.isArray(b.itemListElement));
  if (!itemList) return [];

  const candidates: WebRecipeCandidate[] = [];
  for (const item of itemList.itemListElement) {
    if (item?.url && item?.name) {
      candidates.push({
        title: String(item.name).trim(),
        url: String(item.url).trim(),
        description: item.description ? String(item.description).slice(0, 120) : undefined,
      });
    }
    if (candidates.length >= limit) break;
  }
  return candidates;
}

/**
 * Fetch and extract clean recipe details from a real iCook URL (keeps token usage tiny).
 */
export async function fetchRealRecipeDetail(url: string): Promise<WebRecipeDetail | null> {
  if (!url.startsWith('https://icook.tw/recipes/')) return null;
  const html = await fetchWithTimeout(url, 3000);
  if (!html) return null;

  const blocks = extractJsonLdBlocks(html);
  const recipeBlock = blocks.find((b) => b['@type'] === 'Recipe');
  if (!recipeBlock) return null;

  const ingredients = Array.isArray(recipeBlock.recipeIngredient)
    ? recipeBlock.recipeIngredient.map((x: unknown) => String(x).trim()).filter(Boolean)
    : [];

  const rawSteps = Array.isArray(recipeBlock.recipeInstructions)
    ? recipeBlock.recipeInstructions
    : [];
  const instructions = rawSteps
    .map((s: any) => (typeof s === 'string' ? s : s?.text || s?.name || ''))
    .map((s: string) => s.trim())
    .filter(Boolean)
    .slice(0, 12);

  return {
    title: String(recipeBlock.name || '').trim(),
    url,
    author: recipeBlock.author?.name ? String(recipeBlock.author.name).trim() : undefined,
    ingredients,
    instructions,
    cookTime: recipeBlock.cookTime ? String(recipeBlock.cookTime) : undefined,
    prepTime: recipeBlock.prepTime ? String(recipeBlock.prepTime) : undefined,
  };
}

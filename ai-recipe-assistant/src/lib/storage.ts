import { Recipe } from '@/types/recipe';

const FAVORITES_KEY = 'ai_recipe_favorites_v1';
const HISTORY_KEY = 'ai_recipe_history_v1';
const MAX_HISTORY = 15;

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getFavorites(): Recipe[] {
  return safeRead<Recipe[]>(FAVORITES_KEY, []);
}

export function isFavoriteRecipe(recipeId: string): boolean {
  return getFavorites().some((item) => item.id === recipeId);
}

export function toggleFavoriteRecipe(recipe: Recipe): { favorites: Recipe[]; added: boolean } {
  const current = getFavorites();
  const exists = current.some((item) => item.id === recipe.id);
  const next = exists
    ? current.filter((item) => item.id !== recipe.id)
    : [{ ...recipe, createdAt: recipe.createdAt || Date.now() }, ...current];
  safeWrite(FAVORITES_KEY, next);
  return { favorites: next, added: !exists };
}

export function getHistory(): Recipe[] {
  return safeRead<Recipe[]>(HISTORY_KEY, []);
}

export function addToHistory(recipe: Recipe): Recipe[] {
  const current = getHistory();
  const stamped: Recipe = { ...recipe, createdAt: recipe.createdAt || Date.now() };
  const filtered = current.filter((item) => item.id !== stamped.id && item.title !== stamped.title);
  const next = [stamped, ...filtered].slice(0, MAX_HISTORY);
  safeWrite(HISTORY_KEY, next);
  return next;
}

export function clearHistory(): Recipe[] {
  safeWrite(HISTORY_KEY, []);
  return [];
}

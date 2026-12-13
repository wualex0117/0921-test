export interface RecipeIngredient {
  name: string;
  amount: string;
  isOwned: boolean;
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  instruction: string;
  tip?: string;
}

export interface RecipeSource {
  name: string;
  url: string;
}

export interface RecipeNutrition {
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  healthNote: string;
}

export interface Recipe {
  id: string;
  title: string;
  summary: string;
  mode: 'real' | 'creative';
  cookTime: string;
  prepTime: string;
  difficulty: '簡單' | '中等' | '進階';
  servings: string;
  ownedIngredients: RecipeIngredient[];
  additionalIngredients: RecipeIngredient[];
  steps: RecipeStep[];
  sources: RecipeSource[];
  chefAdvice?: string;
  nutrition?: RecipeNutrition;
  createdAt?: number;
}

export interface RecipeProposal {
  id: string;
  title: string;
  summary: string;
  cookTime: string;
  difficulty: '簡單' | '中等' | '進階';
  missingHint: string;
  sourceHint?: string;
}

export interface GenerateRecipePayload {
  selectedIngredients: string[];
  freeTextIngredients: string;
  mode: 'real' | 'creative';
  tastePreference?: string;
  chosenTitle?: string;
  chosenSourceHint?: string;
}

export interface VisionIngredientsResult {
  matchedPresets: string[];
  extraItems: string[];
  summary: string;
}

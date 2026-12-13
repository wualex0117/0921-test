import { NextRequest, NextResponse } from 'next/server';
import { Recipe } from '@/types/recipe';
import { callGeminiJson, GeminiConfigError, GeminiServiceError } from '@/lib/gemini';

export const maxDuration = 30;

interface RefinePayload {
  currentRecipe: Recipe;
  instruction: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: RefinePayload = await req.json();
    const { currentRecipe, instruction } = body;

    if (!currentRecipe || !instruction?.trim()) {
      return NextResponse.json(
        { error: '請輸入想要微調食譜的需求！' },
        { status: 400 }
      );
    }

    // Compact representation to minimize input tokens while keeping full fidelity
    const compactRecipe = {
      title: currentRecipe.title,
      servings: currentRecipe.servings,
      cookTime: currentRecipe.cookTime,
      prepTime: currentRecipe.prepTime,
      difficulty: currentRecipe.difficulty,
      ownedIngredients: currentRecipe.ownedIngredients,
      additionalIngredients: currentRecipe.additionalIngredients,
      steps: currentRecipe.steps,
      nutrition: currentRecipe.nutrition,
      chefAdvice: currentRecipe.chefAdvice,
    };

    const prompt = `
你是一位貼心的專業主廚。使用者正在查看以下食譜，並希望進行微調：

【目前食譜內容】：
${JSON.stringify(compactRecipe)}

【使用者的微調要求】：
「${instruction.trim()}」

請依照使用者的微調要求，合理調整份量、食材替代方案、烹調方式（如改電鍋/氣炸鍋）、步驟說明，並同步更新營養估算（nutrition）與主廚點評（chefAdvice）。
保持原本相同的 JSON 欄位格式輸出（嚴格只輸出 JSON，勿含 Markdown 標記）：
{
  "title": "調整後的菜餚名稱",
  "summary": "特色簡介",
  "cookTime": "烹調時間",
  "prepTime": "備料時間",
  "difficulty": "簡單 | 中等 | 進階",
  "servings": "份量",
  "ownedIngredients": [{ "name": "名稱", "amount": "份量", "isOwned": true }],
  "additionalIngredients": [{ "name": "名稱", "amount": "份量", "isOwned": false }],
  "steps": [{ "stepNumber": 1, "title": "小標題", "instruction": "詳細說明", "tip": "小撇步" }],
  "nutrition": {
    "calories": "熱量/份",
    "protein": "蛋白質",
    "carbs": "碳水",
    "fat": "脂肪",
    "healthNote": "營養簡評"
  },
  "chefAdvice": "針對此次微調的主廚建議"
}
`;

    const refined = await callGeminiJson<Recipe>({
      parts: [{ text: prompt }],
      temperature: 0.4,
    });

    const updatedRecipe: Recipe = {
      ...refined,
      id: `recipe_${Date.now()}`,
      mode: currentRecipe.mode,
      sources: currentRecipe.sources,
      createdAt: Date.now(),
    };

    return NextResponse.json(updatedRecipe);
  } catch (error: unknown) {
    if (error instanceof GeminiConfigError) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (error instanceof GeminiServiceError) {
      return NextResponse.json(
        { error: error.message, details: error.details },
        { status: 503 }
      );
    }
    console.error('API Error in /api/recipe/refine:', error);
    return NextResponse.json(
      { error: '食譜微調失敗，請稍後再試。' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { GenerateRecipePayload, Recipe } from '@/types/recipe';
import { callGeminiJson, GeminiConfigError, GeminiServiceError } from '@/lib/gemini';
import {
  buildSearchKeywords,
  fetchRealRecipeDetail,
  searchRealRecipesOnWeb,
  WebRecipeDetail,
} from '@/lib/recipeSearch';

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body: GenerateRecipePayload = await req.json();
    const {
      selectedIngredients = [],
      freeTextIngredients = '',
      mode = 'real',
      tastePreference = '',
      chosenTitle = '',
      chosenSourceHint = '',
    } = body;

    const hasSelected = selectedIngredients.length > 0;
    const hasFreeText = freeTextIngredients.trim().length > 0;

    if (!hasSelected && !hasFreeText) {
      return NextResponse.json(
        { error: '請至少選擇或輸入一項食材或調味料！' },
        { status: 400 }
      );
    }

    const selectedListStr =
      selectedIngredients.length > 0 ? selectedIngredients.join('、') : '無特別勾選';
    const freeTextStr = freeTextIngredients.trim() || '無額外手動輸入';
    const preferenceStr = tastePreference.trim()
      ? `【口味偏好/需求】：${tastePreference}`
      : '';
    const chosenStr = chosenTitle
      ? `【使用者指定要烹調的菜色名稱】：${chosenTitle}`
      : '';

    // Mode A: attempt real web recipe retrieval first
    let realRecipeDetail: WebRecipeDetail | null = null;
    if (mode === 'real') {
      try {
        if (chosenSourceHint && chosenSourceHint.startsWith('https://icook.tw/recipes/')) {
          realRecipeDetail = await fetchRealRecipeDetail(chosenSourceHint);
        } else {
          const query = chosenTitle || buildSearchKeywords(selectedIngredients, freeTextIngredients);
          const candidates = await searchRealRecipesOnWeb(query, 3);
          if (candidates.length > 0) {
            realRecipeDetail = await fetchRealRecipeDetail(candidates[0].url);
          }
        }
      } catch (err) {
        console.warn('Web recipe retrieval skipped:', err);
      }
    }

    let modeInstruction = '';
    if (mode === 'real') {
      if (realRecipeDetail) {
        modeInstruction = `
【生成模式：A - 真實網路食譜結構化（已即時檢索真實網頁）】
我們已從台灣真實料理網站取得以下參考食譜資料：
- 原始菜名：${realRecipeDetail.title}
- 原始作者：${realRecipeDetail.author || '愛料理社群作者'}
- 真實來源網址：${realRecipeDetail.url}
- 原始食材列表：${realRecipeDetail.ingredients.join('；')}
- 原始步驟參考：${realRecipeDetail.instructions.join(' → ')}

請以此真實食譜為核心依據，結合使用者的現有材料進行貼心整理（若有缺少的配料如實列入 additionalIngredients，或提供合理替代說明）。
"sources" 陣列必須【原封不動】保留此真實網址：
{
  "name": "愛料理 iCook - ${realRecipeDetail.title}",
  "url": "${realRecipeDetail.url}"
}
`;
      } else {
        modeInstruction = `
【生成模式：A - 網路真實食譜檢索】
1. 請以真實存在於知名料理平台（如：愛料理 iCook、Cookpad 台灣、楊桃美食網、食譜自由配等）上的真實經典食譜為依據。
2. 必須在 "sources" 陣列中，【明確標明來源名稱與參考搜尋連結】。
   - 範例格式：
     {
       "name": "愛料理 iCook - 經典蒜香高麗菜",
       "url": "https://icook.tw/search/蒜香高麗菜"
     }
3. 料理必須合理可行，不可捏造難以執行的做法。
`;
      }
    } else {
      modeInstruction = `
【生成模式：B - AI 創意食譜實驗室】
1. 請以 AI 創意名廚身份，根據現有食材大膽發揮，構想出一道新穎、美味且烹調邏輯可行的創意料理。
2. 即使食材組合看似衝突，也請運用廚藝技巧將其化為和諧美味的菜餚。
3. 在 "sources" 陣列中標明：
     {
       "name": "AI 創意主廚實驗室 (原創構思料理)",
       "url": ""
     }
4. 請在 "chefAdvice" 中特別點評這道料理的【風味碰撞巧思與料理秘訣】。
`;
    }

    const prompt = `
你是一位米其林等級的專業主廚兼營養師。使用者現有以下材料：

【勾選的現有材料】：${selectedListStr}
【額外補充/自由描述】：${freeTextStr}
${preferenceStr}
${chosenStr}

${modeInstruction}

請將使用者現有的食材與可能還需補充的材料清楚分類：
- "ownedIngredients"：包含使用者已有或勾選的食材。
- "additionalIngredients"：若此料理還需要額外常見配料（如水、少量蔥花等），列於此處，若不需要額外材料則回傳空陣列 []。

此外，請依據食材份量估算單人份營養標示（"nutrition" 物件），讓注重健康與減脂的使用者一目了然。

【輸出規範】：
必須【嚴格且僅能】輸出標準 JSON 物件，請勿包含任何 markdown 標記或額外說明文字。

JSON 資料規格定義：
{
  "id": "recipe_${Date.now()}",
  "title": "菜餚名稱",
  "summary": "一句話吸引人的菜色特色介紹（約 30-50 字）",
  "mode": "${mode}",
  "cookTime": "烹調時間（如：15 分鐘）",
  "prepTime": "備料時間（如：10 分鐘）",
  "difficulty": "簡單 | 中等 | 進階",
  "servings": "份量（如：2 人份）",
  "ownedIngredients": [
    { "name": "材料名稱", "amount": "份量（如：半顆、2大匙）", "isOwned": true }
  ],
  "additionalIngredients": [
    { "name": "材料名稱", "amount": "份量（如：適量、少許）", "isOwned": false }
  ],
  "steps": [
    {
      "stepNumber": 1,
      "title": "步驟小標題（如：食材清洗與切塊）",
      "instruction": "具體詳細的烹調操作說明（若有需要計時請明確寫出時間，如：大火快炒 2 分鐘、小火燜煮 10 分鐘）",
      "tip": "此步驟的小撇步或注意事項（選填，若無可留空字串）"
    }
  ],
  "sources": [
    { "name": "來源網站名稱或食譜名", "url": "來源網址或搜尋網址" }
  ],
  "nutrition": {
    "calories": "預估總熱量（如：約 380 kcal / 份）",
    "protein": "蛋白質克數（如：22g）",
    "carbs": "碳水化合物克數（如：18g）",
    "fat": "脂肪克數（如：16g）",
    "healthNote": "一句簡短營養點評（如：高蛋白低醣，適合減脂晚餐）"
  },
  "chefAdvice": "主廚建議與美味秘訣"
}
`;

    const parsed = await callGeminiJson<Recipe>({
      parts: [{ text: prompt }],
      temperature: mode === 'creative' ? 0.8 : 0.4,
    });

    parsed.id = parsed.id || `recipe_${Date.now()}`;
    parsed.mode = mode;
    parsed.createdAt = Date.now();

    // Ensure real scraped URL is preserved if available
    if (realRecipeDetail && (!parsed.sources || parsed.sources.length === 0 || !parsed.sources[0].url)) {
      parsed.sources = [
        {
          name: `愛料理 iCook - ${realRecipeDetail.title}`,
          url: realRecipeDetail.url,
        },
      ];
    }

    return NextResponse.json(parsed);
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
    console.error('API Error in /api/recipe:', error);
    return NextResponse.json(
      { error: '伺服器處理發生錯誤，請稍後重試。' },
      { status: 500 }
    );
  }
}

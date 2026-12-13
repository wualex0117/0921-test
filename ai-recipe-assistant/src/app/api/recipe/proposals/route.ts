import { NextRequest, NextResponse } from 'next/server';
import { GenerateRecipePayload, RecipeProposal } from '@/types/recipe';
import { callGeminiJson, GeminiConfigError, GeminiServiceError } from '@/lib/gemini';
import { buildSearchKeywords, searchRealRecipesOnWeb } from '@/lib/recipeSearch';

export const maxDuration = 25;

interface ProposalsResponse {
  proposals: RecipeProposal[];
}

export async function POST(req: NextRequest) {
  try {
    const body: GenerateRecipePayload = await req.json();
    const {
      selectedIngredients = [],
      freeTextIngredients = '',
      mode = 'real',
      tastePreference = '',
    } = body;

    if (selectedIngredients.length === 0 && !freeTextIngredients.trim()) {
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

    let realCandidatesBlock = '';
    if (mode === 'real') {
      try {
        const query = buildSearchKeywords(selectedIngredients, freeTextIngredients);
        const candidates = await searchRealRecipesOnWeb(query, 4);
        if (candidates.length > 0) {
          realCandidatesBlock = `
【真實網站即時搜尋到的候選食譜】：
${candidates.map((c, idx) => `${idx + 1}. 菜名：「${c.title}」 | 真實連結：${c.url}`).join('\n')}

請優先從上述真實搜尋結果中挑選最適合現有食材的菜色來推薦（可保留完整真實連結於 sourceHint），若不夠 3 道則補上經典真實家常菜。`;
        }
      } catch (err) {
        console.warn('Proposals search skipped:', err);
      }
    }

    const prompt = `
你是一位專業廚師。請根據使用者的現有食材，快速提出 **3 道截然不同風格** 的候選料理提案（只需簡短摘要，不需輸出完整步驟，以節省篇幅）。

【勾選的現有材料】：${selectedListStr}
【額外補充/自由描述】：${freeTextStr}
${preferenceStr}
【模式】：${mode === 'real' ? '模式 A：網路真實食譜（經典家常可靠）' : '模式 B：AI 創意料理實驗室（新穎風味碰撞）'}
${realCandidatesBlock}

【輸出規範】：
必須【嚴格且僅能】輸出標準 JSON 物件：
{
  "proposals": [
    {
      "id": "prop_1",
      "title": "料理名稱",
      "summary": "20字以內吸引人的介紹",
      "cookTime": "如：15 分鐘",
      "difficulty": "簡單 | 中等 | 進階",
      "missingHint": "如：材料齊全 或 僅需補鹽巴與蔥花",
      "sourceHint": "${mode === 'real' ? '若有真實網址請填寫 URL，無則留空字串' : ''}"
    }
  ]
}
`;

    const result = await callGeminiJson<ProposalsResponse>({
      parts: [{ text: prompt }],
      temperature: mode === 'creative' ? 0.85 : 0.4,
      maxOutputTokens: 1000,
    });

    const proposals = (result.proposals || []).slice(0, 3).map((p, idx) => ({
      ...p,
      id: p.id || `prop_${Date.now()}_${idx}`,
    }));

    return NextResponse.json({ proposals });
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
    console.error('API Error in /api/recipe/proposals:', error);
    return NextResponse.json(
      { error: '無法取得料理提案，請稍後再試。' },
      { status: 500 }
    );
  }
}

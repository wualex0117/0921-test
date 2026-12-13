import { NextRequest, NextResponse } from 'next/server';
import { INGREDIENT_CATEGORIES } from '@/data/ingredients';
import { VisionIngredientsResult } from '@/types/recipe';
import { callGeminiJson, GeminiConfigError, GeminiServiceError } from '@/lib/gemini';

export const maxDuration = 25;

interface VisionPayload {
  imageBase64: string;
  mimeType?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: VisionPayload = await req.json();
    const { imageBase64, mimeType = 'image/jpeg' } = body;

    if (!imageBase64) {
      return NextResponse.json(
        { error: '未收到圖片資料，請重新選擇照片。' },
        { status: 400 }
      );
    }

    const allPresetItems = INGREDIENT_CATEGORIES.flatMap((cat) => cat.items);

    const prompt = `
你是一個智慧冰箱食材辨識助手。請仔細觀察這張圖片中的食材、蔬菜、肉品、蛋奶或調味料瓶罐。

【系統內建快速勾選清單】：
${allPresetItems.join('、')}

任務要求：
1. 辨識出圖片中看得到的食材（使用台灣常見繁體中文名稱）。
2. 若辨識出的食材剛好吻合上述「系統內建快速勾選清單」，請將**完全一模一樣的清單字串**放入 "matchedPresets" 陣列中。
3. 若辨識出清單上沒有的食材或可推估約略份量（例如：半顆高麗菜、火龍果、韓式泡菜、味全鮮奶），請放入 "extraItems" 陣列。
4. 用一句簡短友善的繁體中文說明你看到了什麼，填入 "summary"。若圖片模糊或沒有食物，請在 summary 溫馨提示。

【輸出規範】：必須嚴格只輸出 JSON：
{
  "matchedPresets": ["高麗菜", "雞蛋"],
  "extraItems": ["小黃瓜1條", "韓式泡菜"],
  "summary": "已為您從照片中辨識出高麗菜、雞蛋與韓式泡菜！"
}
`;

    const result = await callGeminiJson<VisionIngredientsResult>({
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        },
      ],
      temperature: 0.2,
      maxOutputTokens: 600,
    });

    const presetSet = new Set(allPresetItems);
    const validPresets = (result.matchedPresets || []).filter((item) =>
      presetSet.has(item)
    );

    return NextResponse.json({
      matchedPresets: validPresets,
      extraItems: result.extraItems || [],
      summary: result.summary || '已完成照片食材辨識！',
    });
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
    console.error('API Error in /api/vision-ingredients:', error);
    return NextResponse.json(
      { error: '照片辨識過程發生錯誤，請換一張清晰照片重試。' },
      { status: 500 }
    );
  }
}

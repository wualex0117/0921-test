'use client';

import React, { useState, useEffect } from 'react';
import { Recipe } from '@/types/recipe';
import StepTimer from '@/components/StepTimer';
import {
  Clock,
  Gauge,
  Users,
  CheckCircle,
  ShoppingCart,
  ExternalLink,
  Copy,
  Check,
  Printer,
  Sparkles,
  Globe,
  Lightbulb,
  Heart,
  Flame,
  Wand2,
  Loader2,
  Send,
} from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite: boolean;
  onToggleFavorite: (recipe: Recipe) => void;
  onUpdateRecipe: (updated: Recipe) => void;
  onReset: () => void;
}

const QUICK_REFINE_OPTIONS = [
  '改成電鍋 / 氣炸鍋版',
  '份量調整為 4 人份',
  '改為低脂減鹽健康版',
  '步驟寫得更詳細好懂',
];

export default function RecipeCard({
  recipe,
  isFavorite,
  onToggleFavorite,
  onUpdateRecipe,
  onReset,
}: RecipeCardProps) {
  const [copied, setCopied] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [refineInput, setRefineInput] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);

  // Reset checklist when recipe changes
  useEffect(() => {
    setCheckedIngredients({});
    setRefineError(null);
  }, [recipe.id]);

  const toggleIngredientCheck = (key: string) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const totalIngredientItems =
    recipe.ownedIngredients.length + recipe.additionalIngredients.length;
  const checkedCount = Object.values(checkedIngredients).filter(Boolean).length;

  const handleCopyRecipe = () => {
    const nutritionLine = recipe.nutrition
      ? `\n🔥 【預估營養/份】：${recipe.nutrition.calories} | 蛋白質 ${recipe.nutrition.protein} | 碳水 ${recipe.nutrition.carbs} | 脂肪 ${recipe.nutrition.fat}\n`
      : '';

    const text = `🍽️ 【${recipe.title}】
⏱️ 備料：${recipe.prepTime} | 烹調：${recipe.cookTime} | 難度：${recipe.difficulty} | 份量：${recipe.servings}
${nutritionLine}
📝 【特色介紹】
${recipe.summary}

🥗 【現有食材】
${recipe.ownedIngredients.map((i) => `• ${i.name}：${i.amount}`).join('\n')}

🛒 【額外補充材料】
${recipe.additionalIngredients.length > 0 ? recipe.additionalIngredients.map((i) => `• ${i.name}：${i.amount}`).join('\n') : '無'}

👩‍🍳 【料理步驟】
${recipe.steps.map((s) => `${s.stepNumber}. 【${s.title}】${s.instruction} ${s.tip ? `(秘訣: ${s.tip})` : ''}`).join('\n\n')}

💡 【主廚秘訣】
${recipe.chefAdvice || '趁熱享用風味最佳！'}

${recipe.sources && recipe.sources.length > 0 && recipe.sources[0].url ? `🔗 【參考來源】：${recipe.sources.map((s) => `${s.name} (${s.url})`).join(', ')}` : ''}
`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleRefine = async (instructionText: string) => {
    const trimmed = instructionText.trim();
    if (!trimmed || isRefining) return;

    setIsRefining(true);
    setRefineError(null);

    try {
      const res = await fetch('/api/recipe/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentRecipe: recipe,
          instruction: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || '食譜微調失敗');
      }
      onUpdateRecipe(data as Recipe);
      setRefineInput('');
    } catch (err: unknown) {
      setRefineError(
        err instanceof Error ? err.message : '微調失敗，請稍後再試'
      );
    } finally {
      setIsRefining(false);
    }
  };

  return (
    <article className="bg-white rounded-3xl border border-stone-200/90 shadow-md overflow-hidden transition-all print:border-none print:shadow-none">
      {/* Top Banner / Mode & Actions */}
      <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-amber-600 p-6 sm:p-8 text-white relative">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold tracking-wide">
            {recipe.mode === 'real' ? (
              <>
                <Globe className="w-3.5 h-3.5" />
                模式 A：網路真實食譜檢索
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                模式 B：AI 創意料理實驗室
              </>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap print:hidden">
            <button
              type="button"
              onClick={() => onToggleFavorite(recipe)}
              className={`text-xs px-3 py-1.5 rounded-xl backdrop-blur-md transition-colors flex items-center gap-1.5 font-medium cursor-pointer ${
                isFavorite
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'bg-white/20 hover:bg-white/30 text-white'
              }`}
              title={isFavorite ? '已收藏，點擊可取消' : '收藏這道食譜'}
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-white' : ''}`} />
              {isFavorite ? '已收藏' : '收藏'}
            </button>

            <button
              type="button"
              onClick={handleCopyRecipe}
              className="text-xs px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md transition-colors flex items-center gap-1.5 font-medium cursor-pointer"
              title="複製全文至剪貼簿"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-200" />
                  已複製！
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  複製食譜
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="text-xs px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md transition-colors flex items-center gap-1.5 font-medium cursor-pointer"
              title="友善列印"
            >
              <Printer className="w-3.5 h-3.5" />
              列印
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight drop-shadow-xs">
          {recipe.title}
        </h1>
        <p className="text-amber-100 text-xs sm:text-sm mt-2 max-w-2xl leading-relaxed">
          {recipe.summary}
        </p>

        {/* Recipe Meta Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5">
          <div className="bg-black/15 backdrop-blur-sm rounded-xl p-2.5 flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-amber-200 shrink-0" />
            <div>
              <div className="text-[10px] text-amber-200 uppercase font-medium">烹調時間</div>
              <div className="text-xs sm:text-sm font-bold">{recipe.cookTime}</div>
            </div>
          </div>

          <div className="bg-black/15 backdrop-blur-sm rounded-xl p-2.5 flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-amber-200 shrink-0" />
            <div>
              <div className="text-[10px] text-amber-200 uppercase font-medium">備料時間</div>
              <div className="text-xs sm:text-sm font-bold">{recipe.prepTime}</div>
            </div>
          </div>

          <div className="bg-black/15 backdrop-blur-sm rounded-xl p-2.5 flex items-center gap-2.5">
            <Gauge className="w-4 h-4 text-amber-200 shrink-0" />
            <div>
              <div className="text-[10px] text-amber-200 uppercase font-medium">料理難度</div>
              <div className="text-xs sm:text-sm font-bold">{recipe.difficulty}</div>
            </div>
          </div>

          <div className="bg-black/15 backdrop-blur-sm rounded-xl p-2.5 flex items-center gap-2.5">
            <Users className="w-4 h-4 text-amber-200 shrink-0" />
            <div>
              <div className="text-[10px] text-amber-200 uppercase font-medium">建議份量</div>
              <div className="text-xs sm:text-sm font-bold">{recipe.servings}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Body Content */}
      <div className="p-6 sm:p-8 space-y-8">
        {/* Nutrition Estimation Block */}
        {recipe.nutrition && (
          <section className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-500" />
                單人份預估營養標示
              </h2>
              <span className="text-xs text-stone-500">{recipe.nutrition.healthNote}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-white rounded-xl border border-stone-200/80 p-3 text-center">
                <div className="text-[11px] text-stone-400">預估熱量</div>
                <div className="text-sm font-extrabold text-orange-600 mt-0.5">
                  {recipe.nutrition.calories}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-stone-200/80 p-3 text-center">
                <div className="text-[11px] text-stone-400">蛋白質</div>
                <div className="text-sm font-extrabold text-emerald-700 mt-0.5">
                  {recipe.nutrition.protein}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-stone-200/80 p-3 text-center">
                <div className="text-[11px] text-stone-400">碳水化合物</div>
                <div className="text-sm font-extrabold text-amber-700 mt-0.5">
                  {recipe.nutrition.carbs}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-stone-200/80 p-3 text-center">
                <div className="text-[11px] text-stone-400">脂肪</div>
                <div className="text-sm font-extrabold text-rose-700 mt-0.5">
                  {recipe.nutrition.fat}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Ingredients Block with Interactive Prep Checklist */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <span>🥗</span> 食材與調味料清單
            </h2>
            <span className="text-xs text-stone-500 print:hidden">
              💡 點擊材料即可打勾備料（已備 {checkedCount} / {totalIngredientItems} 項）
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Owned Ingredients */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm mb-3">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                現有食材 / 已具備材料 ({recipe.ownedIngredients.length})
              </div>
              <ul className="divide-y divide-emerald-100 text-xs sm:text-sm">
                {recipe.ownedIngredients.map((item, idx) => {
                  const key = `owned_${idx}`;
                  const isDone = !!checkedIngredients[key];
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => toggleIngredientCheck(key)}
                        className="w-full py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-emerald-100/40 rounded-lg px-1.5 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors print:hidden ${
                              isDone
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white border-emerald-300'
                            }`}
                          >
                            {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span
                            className={`font-medium transition-all ${
                              isDone ? 'line-through text-stone-400' : 'text-stone-800'
                            }`}
                          >
                            {item.name}
                          </span>
                        </div>
                        <span
                          className={`font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                            isDone
                              ? 'bg-stone-100 text-stone-400 line-through'
                              : 'text-emerald-700 bg-emerald-100/60'
                          }`}
                        >
                          {item.amount}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Additional / Optional Ingredients */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm mb-3">
                <ShoppingCart className="w-4 h-4 text-amber-600" />
                建議補充材料 / 常備配料 ({recipe.additionalIngredients.length})
              </div>
              {recipe.additionalIngredients.length > 0 ? (
                <ul className="divide-y divide-amber-100 text-xs sm:text-sm">
                  {recipe.additionalIngredients.map((item, idx) => {
                    const key = `add_${idx}`;
                    const isDone = !!checkedIngredients[key];
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleIngredientCheck(key)}
                          className="w-full py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-amber-100/40 rounded-lg px-1.5 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors print:hidden ${
                                isDone
                                  ? 'bg-amber-600 border-amber-600 text-white'
                                  : 'bg-white border-amber-300'
                              }`}
                            >
                              {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                            </span>
                            <span
                              className={`font-medium transition-all ${
                                isDone ? 'line-through text-stone-400' : 'text-stone-800'
                              }`}
                            >
                              {item.name}
                            </span>
                          </div>
                          <span
                            className={`font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                              isDone
                                ? 'bg-stone-100 text-stone-400 line-through'
                                : 'text-amber-800 bg-amber-100/60'
                            }`}
                          >
                            {item.amount}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-xs text-stone-500 italic py-2">
                  太棒了！手邊現有食材已完全足夠，無需額外補充。
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Step-by-Step Instructions with Built-in Timers */}
        <section>
          <h2 className="text-lg font-bold text-stone-900 mb-4 flex items-center gap-2">
            <span>👩‍🍳</span> 詳細料理步驟
          </h2>

          <div className="space-y-4">
            {recipe.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="rounded-2xl border border-stone-200 p-4 sm:p-5 bg-stone-50/50 hover:bg-stone-50 transition-colors"
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-8 h-8 rounded-full bg-orange-500 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
                    {step.stepNumber}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                      {step.instruction}
                    </p>

                    {/* Auto-detected interactive countdown timer */}
                    <StepTimer instruction={step.instruction} />

                    {step.tip && (
                      <div className="mt-2 text-xs bg-amber-50 text-amber-900 border border-amber-200/80 rounded-xl p-2.5 flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">主廚撇步：</span>
                          <span>{step.tip}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Chef Advice / Cooking Wisdom */}
        {recipe.chefAdvice && (
          <section className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-200 p-5">
            <h3 className="text-sm font-bold text-orange-950 flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-orange-600" />
              主廚點評與美味秘訣
            </h3>
            <p className="text-xs sm:text-sm text-orange-900/90 leading-relaxed">
              {recipe.chefAdvice}
            </p>
          </section>
        )}

        {/* AI Chef Interactive Refiner */}
        <section className="rounded-2xl border border-orange-200/80 bg-orange-50/40 p-5 space-y-3 print:hidden">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
              <Wand2 className="w-4 h-4 text-orange-600" />
              💬 AI 主廚即時微調（沒某樣材料？想換鍋具或調份量？）
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_REFINE_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={isRefining}
                onClick={() => handleRefine(opt)}
                className="text-xs px-3 py-1.5 rounded-xl bg-white hover:bg-orange-100/70 border border-stone-200 hover:border-orange-300 text-stone-700 font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                ✨ {opt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRefine(refineInput);
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={refineInput}
              onChange={(e) => setRefineInput(e.target.value)}
              disabled={isRefining}
              placeholder="輸入微調指令：例如『沒有米酒怎麼替代？』、『我不吃辣請調整』..."
              className="flex-1 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={isRefining || !refineInput.trim()}
              className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-stone-300 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              {isRefining ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  調整中...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  微調食譜
                </>
              )}
            </button>
          </form>

          {refineError && (
            <p className="text-xs text-rose-600 font-medium">{refineError}</p>
          )}
        </section>

        {/* Sources Attribution */}
        {recipe.sources && recipe.sources.length > 0 && (
          <section className="border-t border-stone-200 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-stone-400" />
              食譜來源與參考出處：
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {recipe.sources.map((src, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-2 text-xs p-3 rounded-xl bg-stone-50 border border-stone-200 text-stone-800"
                >
                  <span className="font-medium">{src.name}</span>
                  {src.url ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-orange-600 hover:text-orange-700 hover:underline font-semibold ml-1 cursor-pointer"
                    >
                      開啟連結
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-stone-400 text-[11px]">
                      (AI 原創生成無外部網址)
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Bottom Actions */}
        <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
          <p className="text-xs text-stone-400">
            想要調整食材或嘗試另一種模式？
          </p>
          <button
            type="button"
            onClick={onReset}
            className="w-full sm:w-auto text-xs sm:text-sm px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-medium transition-colors cursor-pointer"
          >
            返回重新挑選食材
          </button>
        </div>
      </div>
    </article>
  );
}

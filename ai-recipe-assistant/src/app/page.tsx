'use client';

import React, { useState, useRef, useEffect } from 'react';
import Header from '@/components/Header';
import ModeSelector from '@/components/ModeSelector';
import IngredientSelector from '@/components/IngredientSelector';
import LoadingState from '@/components/LoadingState';
import ProposalPicker from '@/components/ProposalPicker';
import RecipeCard from '@/components/RecipeCard';
import SavedRecipesDrawer from '@/components/SavedRecipesDrawer';
import { Recipe, RecipeProposal } from '@/types/recipe';
import {
  addToHistory,
  clearHistory,
  getFavorites,
  getHistory,
  toggleFavoriteRecipe,
} from '@/lib/storage';
import {
  ChefHat,
  AlertCircle,
  ArrowRight,
  ListChecks,
  Zap,
} from 'lucide-react';

export default function Home() {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    '高麗菜',
    '大蒜',
  ]);
  const [freeText, setFreeText] = useState<string>('醬油適量、五花肉片');
  const [mode, setMode] = useState<'real' | 'creative'>('real');
  const [tastePreference, setTastePreference] = useState<string>('清淡少油');
  const [useProposalsFirst, setUseProposalsFirst] = useState<boolean>(true);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [proposals, setProposals] = useState<RecipeProposal[]>([]);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [history, setHistory] = useState<Recipe[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const resultSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFavorites(getFavorites());
    setHistory(getHistory());
  }, []);

  const totalIngredientsCount =
    selectedIngredients.length + (freeText.trim() ? 1 : 0);

  const scrollToResult = () => {
    setTimeout(() => {
      resultSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 100);
  };

  const handleGenerateFullRecipe = async (
    chosenTitle?: string,
    chosenSourceHint?: string
  ) => {
    setIsLoading(true);
    setError(null);
    if (!chosenTitle) {
      setProposals([]);
    }

    try {
      const response = await fetch('/api/recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedIngredients,
          freeTextIngredients: freeText,
          mode,
          tastePreference,
          chosenTitle,
          chosenSourceHint,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || '生成失敗，請稍後重試。');
      }

      const generated = data as Recipe;
      setRecipe(generated);
      setProposals([]);
      setHistory(addToHistory(generated));
      scrollToResult();
    } catch (err: unknown) {
      console.error('Failed to generate recipe:', err);
      setError(
        err instanceof Error
          ? err.message
          : '發生未知錯誤，請確認網路連線或稍後再試。'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFetchProposals = async () => {
    if (totalIngredientsCount === 0) {
      setError('請至少選擇一項食材或在自由輸入框填寫現有材料！');
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecipe(null);

    try {
      const response = await fetch('/api/recipe/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedIngredients,
          freeTextIngredients: freeText,
          mode,
          tastePreference,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || '無法取得提案，請稍後重試。');
      }

      setProposals(data.proposals || []);
      scrollToResult();
    } catch (err: unknown) {
      console.error('Failed to fetch proposals:', err);
      setError(
        err instanceof Error
          ? err.message
          : '取得提案失敗，請確認網路連線或稍後再試。'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrimarySubmit = () => {
    if (totalIngredientsCount === 0) {
      setError('請至少選擇一項食材或在自由輸入框填寫現有材料！');
      return;
    }
    if (useProposalsFirst) {
      handleFetchProposals();
    } else {
      handleGenerateFullRecipe();
    }
  };

  const handleToggleFavorite = (target: Recipe) => {
    const { favorites: nextFavs } = toggleFavoriteRecipe(target);
    setFavorites(nextFavs);
  };

  const handleUpdateRecipe = (updated: Recipe) => {
    setRecipe(updated);
    setHistory(addToHistory(updated));
  };

  const handleReset = () => {
    setRecipe(null);
    setProposals([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isCurrentFavorite = recipe
    ? favorites.some((f) => f.id === recipe.id)
    : false;

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div>
        <Header
          favoritesCount={favorites.length}
          historyCount={history.length}
          onOpenSaved={() => setIsDrawerOpen(true)}
        />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
          {/* Hero Welcome Banner */}
          <div className="text-center space-y-2 print:hidden">
            <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-orange-100 text-orange-800 tracking-wide">
              🍳 課程期末升級版 · 多模態 AI 料理助手
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              拍張冰箱照，讓 AI 為你端出好菜
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 max-w-xl mx-auto">
              支援拍照辨識食材、真實網站即時檢索、創意料理提案挑選、營養估算與互動烹飪計時器！
            </p>
          </div>

          {/* Mode Selector */}
          <section className="print:hidden">
            <ModeSelector mode={mode} onChange={setMode} />
          </section>

          {/* Ingredients Input & Selection */}
          <section className="print:hidden">
            <IngredientSelector
              selectedIngredients={selectedIngredients}
              onChangeSelected={setSelectedIngredients}
              freeText={freeText}
              onChangeFreeText={setFreeText}
              tastePreference={tastePreference}
              onChangeTastePreference={setTastePreference}
            />
          </section>

          {/* Error Banner */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3 text-rose-900 print:hidden">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="text-sm font-bold">生成提醒</div>
                <div className="text-xs mt-0.5">{error}</div>
              </div>
            </div>
          )}

          {/* Generation Strategy & Submit CTA */}
          {!isLoading && (
            <div className="space-y-3 pt-1 print:hidden">
              {/* Two-stage vs Direct toggle */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setUseProposalsFirst(true)}
                  className={`text-xs px-3.5 py-1.5 rounded-full border font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    useProposalsFirst
                      ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                      : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  先推薦 3 道提案挑選（推薦）
                </button>
                <button
                  type="button"
                  onClick={() => setUseProposalsFirst(false)}
                  className={`text-xs px-3.5 py-1.5 rounded-full border font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    !useProposalsFirst
                      ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                      : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  直接生成 1 道完整食譜
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrimarySubmit}
                disabled={totalIngredientsCount === 0}
                className={`w-full py-4 px-6 rounded-2xl font-bold text-base sm:text-lg flex items-center justify-center gap-3 transition-all duration-200 cursor-pointer shadow-md ${
                  totalIngredientsCount > 0
                    ? 'bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 text-white hover:opacity-95 shadow-orange-500/25 hover:shadow-orange-500/35 active:scale-[0.99]'
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                }`}
              >
                <ChefHat className="w-5 h-5" />
                <span>
                  {useProposalsFirst
                    ? mode === 'real'
                      ? '檢索 3 道真實食譜提案'
                      : '構思 3 道 AI 創意提案'
                    : mode === 'real'
                    ? '立即檢索網路真實食譜'
                    : '立即生成 AI 創意料理'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <p className="text-center text-[11px] text-stone-400">
                已準備 {selectedIngredients.length} 項勾選食材{' '}
                {freeText.trim() ? '+ 自由備註' : ''}
              </p>
            </div>
          )}

          {/* Loading Indicator */}
          {isLoading && (
            <section className="pt-4">
              <LoadingState mode={mode} />
            </section>
          )}

          {/* Proposals or Full Recipe Presentation */}
          <section ref={resultSectionRef}>
            {!isLoading && proposals.length > 0 && !recipe && (
              <div className="pt-4">
                <ProposalPicker
                  proposals={proposals}
                  mode={mode}
                  onSelectProposal={(prop) =>
                    handleGenerateFullRecipe(prop.title, prop.sourceHint)
                  }
                  onRefreshProposals={handleFetchProposals}
                />
              </div>
            )}

            {recipe && !isLoading && (
              <div className="pt-4">
                <RecipeCard
                  recipe={recipe}
                  isFavorite={isCurrentFavorite}
                  onToggleFavorite={handleToggleFavorite}
                  onUpdateRecipe={handleUpdateRecipe}
                  onReset={handleReset}
                />
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Saved Favorites & History Drawer */}
      <SavedRecipesDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        favorites={favorites}
        history={history}
        onSelectRecipe={(item) => {
          setProposals([]);
          setRecipe(item);
          scrollToResult();
        }}
        onRemoveFavorite={handleToggleFavorite}
        onClearHistory={() => setHistory(clearHistory())}
      />

      {/* Footer (Compliant with no personal info / no student ID) */}
      <footer className="border-t border-stone-200 bg-white py-6 mt-12 text-center text-xs text-stone-400 print:hidden">
        <div className="max-w-4xl mx-auto px-4 space-y-1">
          <p className="font-medium text-stone-600">
            AI 食譜檢索與創作網站 · 課程期末專題報告
          </p>
          <p className="text-[11px]">
            技術棧：Next.js + Tailwind CSS + Google Gemini API（多模態視覺 &amp; 即時檢索）· 遵循開源與環境變數資安規範
          </p>
        </div>
      </footer>
    </div>
  );
}

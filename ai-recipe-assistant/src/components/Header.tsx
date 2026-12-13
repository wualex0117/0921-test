'use client';

import React from 'react';
import { ChefHat, Sparkles, ShieldCheck, Bookmark } from 'lucide-react';

interface HeaderProps {
  favoritesCount: number;
  historyCount: number;
  onOpenSaved: () => void;
}

export default function Header({
  favoritesCount,
  historyCount,
  onOpenSaved,
}: HeaderProps) {
  const totalSaved = favoritesCount + historyCount;

  return (
    <header className="border-b border-stone-200 bg-white/85 backdrop-blur-md sticky top-0 z-30 shadow-xs print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
                AI 食譜檢索與創作小助手
              </h1>
              <span className="hidden md:inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-medium">
                <Sparkles className="w-3 h-3" /> v2.0 進階版
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              拍照辨識、真實食譜即時檢索、創意主廚與互動料理計時器
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-center">
          <button
            type="button"
            onClick={onOpenSaved}
            className="inline-flex items-center gap-1.5 text-xs text-stone-700 bg-stone-100 hover:bg-orange-50 hover:text-orange-700 border border-stone-200 hover:border-orange-300 px-3 py-1.5 rounded-full font-semibold transition-colors cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 text-orange-500" />
            <span>收藏與紀錄</span>
            {totalSaved > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-orange-500 text-white font-bold">
                {favoritesCount > 0 ? favoritesCount : historyCount}
              </span>
            )}
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 rounded-full font-medium shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            環境變數安全保護
          </span>
        </div>
      </div>
    </header>
  );
}

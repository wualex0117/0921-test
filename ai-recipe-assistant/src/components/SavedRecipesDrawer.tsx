'use client';

import React, { useState } from 'react';
import { Recipe } from '@/types/recipe';
import { X, Heart, Clock, Trash2, Globe, Sparkles, ChevronRight } from 'lucide-react';

interface SavedRecipesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: Recipe[];
  history: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  onRemoveFavorite: (recipe: Recipe) => void;
  onClearHistory: () => void;
}

export default function SavedRecipesDrawer({
  isOpen,
  onClose,
  favorites,
  history,
  onSelectRecipe,
  onRemoveFavorite,
  onClearHistory,
}: SavedRecipesDrawerProps) {
  const [activeTab, setActiveTab] = useState<'favorites' | 'history'>('favorites');

  if (!isOpen) return null;

  const list = activeTab === 'favorites' ? favorites : history;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs print:hidden">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-stone-900">我的食譜筆記本</h2>
            <p className="text-xs text-stone-500">資料安全儲存在本機瀏覽器，離線也能查看（0 Token 消耗）</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-stone-100 text-stone-500 cursor-pointer"
            title="關閉"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-stone-200 bg-stone-50/60 p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('favorites')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'favorites'
                ? 'bg-white text-rose-600 shadow-xs border border-stone-200/80'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${activeTab === 'favorites' ? 'fill-rose-500' : ''}`} />
            我的收藏 ({favorites.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'bg-white text-orange-600 shadow-xs border border-stone-200/80'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            近期瀏覽 ({history.length})
          </button>
        </div>

        {/* Content List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {list.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-2">
              <div className="text-3xl">{activeTab === 'favorites' ? '❤️' : '📖'}</div>
              <p className="text-sm font-semibold text-stone-700">
                {activeTab === 'favorites' ? '尚未收藏任何食譜' : '目前沒有生成紀錄'}
              </p>
              <p className="text-xs text-stone-400">
                {activeTab === 'favorites'
                  ? '產生食譜後點擊右上角愛心按鈕，即可將美味配方存起來！'
                  : '每次生成的食譜都會自動保留在此處方便回顧。'}
              </p>
            </div>
          ) : (
            list.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-stone-200 p-3.5 hover:border-orange-300 hover:bg-orange-50/30 transition-all group"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRecipe(item);
                      onClose();
                    }}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-semibold inline-flex items-center gap-1 ${
                          item.mode === 'real'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-orange-100 text-orange-800'
                        }`}
                      >
                        {item.mode === 'real' ? (
                          <Globe className="w-2.5 h-2.5" />
                        ) : (
                          <Sparkles className="w-2.5 h-2.5" />
                        )}
                        {item.mode === 'real' ? '真實食譜' : 'AI 創意'}
                      </span>
                      <span className="text-[11px] text-stone-400">
                        {item.cookTime} · {item.difficulty}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-stone-900 group-hover:text-orange-700 flex items-center gap-1">
                      <span>{item.title}</span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h3>
                    <p className="text-xs text-stone-500 line-clamp-2 mt-0.5">
                      {item.summary}
                    </p>
                  </button>

                  {activeTab === 'favorites' && (
                    <button
                      type="button"
                      onClick={() => onRemoveFavorite(item)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="取消收藏"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {activeTab === 'history' && history.length > 0 && (
          <div className="p-4 border-t border-stone-200">
            <button
              type="button"
              onClick={onClearHistory}
              className="w-full py-2 text-xs text-stone-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-stone-200 font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              清空瀏覽紀錄
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { RecipeProposal } from '@/types/recipe';
import { Clock, Gauge, ArrowRight, RefreshCw, Globe, Sparkles } from 'lucide-react';

interface ProposalPickerProps {
  proposals: RecipeProposal[];
  mode: 'real' | 'creative';
  onSelectProposal: (proposal: RecipeProposal) => void;
  onRefreshProposals: () => void;
}

export default function ProposalPicker({
  proposals,
  mode,
  onSelectProposal,
  onRefreshProposals,
}: ProposalPickerProps) {
  return (
    <div className="bg-white rounded-3xl border border-orange-200 p-5 sm:p-7 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-700 bg-orange-100 px-2.5 py-0.5 rounded-full mb-1.5">
            {mode === 'real' ? (
              <>
                <Globe className="w-3 h-3" /> 模式 A 真實食譜提案
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3" /> 模式 B 創意料理提案
              </>
            )}
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-stone-900">
            為您精選了 3 道候選料理，想煮哪一道？
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            先挑選最合胃口的菜色，再展開完整步驟與材料份量（省時又省 Token！）
          </p>
        </div>

        <button
          type="button"
          onClick={onRefreshProposals}
          className="self-start sm:self-auto text-xs px-3.5 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          換一批提案
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {proposals.map((prop, idx) => (
          <button
            key={prop.id}
            type="button"
            onClick={() => onSelectProposal(prop)}
            className="text-left rounded-2xl border border-stone-200 p-4 sm:p-5 bg-stone-50/50 hover:bg-orange-50/70 hover:border-orange-400 hover:shadow-md transition-all flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-stone-900 text-white">
                  提案 {idx + 1}
                </span>
                {prop.sourceHint && prop.sourceHint.startsWith('http') && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    實網站驗證
                  </span>
                )}
              </div>

              <h4 className="text-base font-extrabold text-stone-900 group-hover:text-orange-700 transition-colors">
                {prop.title}
              </h4>

              <p className="text-xs text-stone-600 leading-relaxed">
                {prop.summary}
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-stone-200/70">
              <div className="flex items-center justify-between text-[11px] text-stone-500">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5 text-orange-500" />
                  {prop.cookTime}
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <Gauge className="w-3.5 h-3.5 text-amber-500" />
                  {prop.difficulty}
                </span>
              </div>

              <div className="text-[11px] bg-white border border-stone-200/80 rounded-lg px-2.5 py-1.5 text-stone-700">
                🛒 {prop.missingHint}
              </div>

              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-orange-600 group-hover:text-orange-700 pt-1">
                <span>就決定煮這道！</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

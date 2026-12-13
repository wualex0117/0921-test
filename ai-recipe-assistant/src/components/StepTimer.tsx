'use client';

import React, { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw, BellRing } from 'lucide-react';

interface StepTimerProps {
  instruction: string;
}

/**
 * Detect cooking/marinating durations in Chinese text (e.g., "15分鐘", "30秒", "1小時")
 */
function parseDurationSeconds(text: string): { seconds: number; label: string } | null {
  const match = text.match(/(\d+(?:\.\d+)?)\s*(?:~|-|至|到)?\s*(\d+(?:\.\d+)?)?\s*(小時|分鐘|分|秒鐘|秒)/);
  if (!match) return null;

  const num = parseFloat(match[2] || match[1]);
  if (isNaN(num) || num <= 0 || num > 180) return null;

  const unit = match[3];
  let seconds = 0;
  if (unit === '小時') {
    seconds = Math.round(num * 3600);
  } else if (unit === '分鐘' || unit === '分') {
    seconds = Math.round(num * 60);
  } else {
    seconds = Math.round(num);
  }

  return {
    seconds,
    label: `${match[2] ? `${match[1]}~${match[2]}` : match[1]} ${unit}`,
  };
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.25, 0.5].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime + offset);
      gain.gain.setValueAtTime(0.15, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.2);
    });
  } catch {
    // Audio playback blocked or unsupported
  }
}

export default function StepTimer({ instruction }: StepTimerProps) {
  const parsed = parseDurationSeconds(instruction);
  const initialSeconds = parsed?.seconds ?? 0;

  const [remaining, setRemaining] = useState<number>(initialSeconds);
  const [running, setRunning] = useState<boolean>(false);
  const [finished, setFinished] = useState<boolean>(false);

  useEffect(() => {
    setRemaining(initialSeconds);
    setRunning(false);
    setFinished(false);
  }, [initialSeconds]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setRunning(false);
          setFinished(true);
          playBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  if (!parsed) return null;

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div
      className={`mt-2.5 inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition-all print:hidden ${
        finished
          ? 'bg-emerald-50 border-emerald-300 text-emerald-800 animate-pulse'
          : running
          ? 'bg-orange-50 border-orange-300 text-orange-900'
          : 'bg-white border-stone-200 text-stone-700'
      }`}
    >
      {finished ? (
        <BellRing className="w-3.5 h-3.5 text-emerald-600" />
      ) : (
        <Timer className="w-3.5 h-3.5 text-orange-500" />
      )}

      <span className="font-mono font-bold text-sm tracking-tight">{formatted}</span>
      <span className="text-[11px] text-stone-400">({parsed.label})</span>

      <div className="flex items-center gap-1 ml-1">
        {!finished && (
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className={`px-2 py-1 rounded-lg font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
              running
                ? 'bg-amber-200 text-amber-950 hover:bg-amber-300'
                : 'bg-orange-500 text-white hover:bg-orange-600'
            }`}
          >
            {running ? (
              <>
                <Pause className="w-3 h-3" /> 暫停
              </>
            ) : (
              <>
                <Play className="w-3 h-3" /> {remaining < initialSeconds ? '繼續' : '計時'}
              </>
            )}
          </button>
        )}

        {(running || remaining !== initialSeconds || finished) && (
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setFinished(false);
              setRemaining(initialSeconds);
            }}
            className="p-1 rounded-lg hover:bg-stone-200/70 text-stone-500 cursor-pointer"
            title="重設計時器"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

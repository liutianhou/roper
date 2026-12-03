import React from 'react';
import { HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onRestart: () => void;
  onPause: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  onToggleMute,
  onRestart,
  onPause,
}) => {
  const formattedTime = hud.elapsedTime.toFixed(1);
  const showTutorial = Boolean(hud.tutorialHint) && hud.elapsedTime < 11;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      {/* Top Perimeter Bar: Left Status Cluster + Right Compact Utility Icons */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-left world-matched readout cluster */}
        <div className="flex flex-col gap-1.5">
          {/* Kicker: Level number & title (clean unboxed text) */}
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#3C4357] hud-text-outline">
            <span className="font-mono-num">第 {String(hud.levelId).padStart(2, '0')} 关</span>
            <span aria-hidden="true">·</span>
            <span>{hud.levelTitle}</span>
          </div>

          {/* Hero Readouts: Custom SVG Coin Counter + Tabular Timer */}
          <div className="flex items-center gap-5">
            <div
              className="flex items-center gap-2"
              aria-label={`已收集金币 ${hud.coinsCollected} / ${hud.totalCoins}`}
              data-testid="hud-coins"
            >
              {/* Code-authored inline SVG coin matching in-world collectible 1-to-1 */}
              <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0 drop-shadow-[0_2px_0_rgba(30,34,45,0.2)]">
                <circle cx="12" cy="12" r="10.5" fill="#1E222D" />
                <circle cx="12" cy="12" r="8.5" fill="#F7C948" />
                <rect x="9.5" y="7" width="5" height="10" rx="2" fill="#E09F1F" />
                <circle cx="8.8" cy="8.5" r="1.8" fill="#FFF9E0" />
              </svg>
              <span className="font-mono-num text-2xl sm:text-3xl font-bold text-[#1E222D] hud-text-outline leading-none">
                {hud.coinsCollected}
                <span className="text-lg text-[#565E73]">/{hud.totalCoins}</span>
              </span>
            </div>

            <div
              className="flex items-baseline gap-1.5"
              aria-label={`用时 ${formattedTime} 秒`}
              data-testid="hud-timer"
            >
              <span className="text-xs font-bold text-[#565E73] hud-text-outline">用时</span>
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-[#1E222D] hud-text-outline leading-none">
                {formattedTime}s
              </span>
            </div>
          </div>
        </div>

        {/* Top-right compact square icon buttons (Mute, Restart, Pause) */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? '开启音效' : '静音'}
            title={muted ? '开启音效 (M)' : '静音 (M)'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#1E222D] bg-[#F7F3EA] text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
          >
            {muted ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="重新开始本关"
            title="重新开始 (R)"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#1E222D] bg-[#F7F3EA] text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="暂停游戏"
            title="暂停 (P / Esc)"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#1E222D] bg-[#F7F3EA] text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
              <rect x="6" y="5" width="4.5" height="14" rx="1.5" />
              <rect x="13.5" y="5" width="4.5" height="14" rx="1.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom quiet tutorial hint (unboxed, non-occluding) */}
      <div className="flex justify-center">
        {showTutorial && (
          <p className="text-xs sm:text-sm font-bold text-[#2A2F3D]/85 hud-text-outline text-center px-3">
            {hud.tutorialHint}
          </p>
        )}
      </div>
    </div>
  );
};

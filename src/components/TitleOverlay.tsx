import React from 'react';

interface TitleOverlayProps {
  clearedCount: number;
  totalLevels: number;
  highestUnlocked: number;
  muted: boolean;
  onStart: () => void;
  onOpenLevels: () => void;
  onToggleMute: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  clearedCount,
  totalLevels,
  highestUnlocked,
  muted,
  onStart,
  onOpenLevels,
  onToggleMute,
}) => {
  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-5 sm:p-8">
      {/* Top row: quiet audio toggle pinned top-right */}
      <div className="relative flex w-full items-start justify-center pt-1 sm:pt-2">
        <div className="flex flex-col items-center text-center max-w-md">
          {/* Bespoke inline SVG Roper Title Emblem */}
          <svg
            viewBox="0 0 360 124"
            className="w-64 sm:w-80 md:w-96 h-auto overflow-visible"
            role="img"
            aria-label="ROPER 绳索跑酷"
          >
            {/* Suspended Grapple Hook Ring integrated above the O */}
            <line
              x1="126"
              y1="0"
              x2="126"
              y2="22"
              stroke="#1E222D"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="126" cy="24" r="13" fill="#FF8A1E" stroke="#1E222D" strokeWidth="3.5" />
            <circle cx="126" cy="24" r="5.5" fill="#F7F3EA" stroke="#1E222D" strokeWidth="2.5" />
            {/* Curved taut rope sweeping into the runner emblem */}
            <path
              d="M137 30 Q 190 44 256 18"
              fill="none"
              stroke="#1E222D"
              strokeWidth="3.2"
              strokeDasharray="6 6"
              strokeLinecap="round"
              opacity="0.45"
            />
            {/* Small runner silhouette emblem perched on the rope */}
            <g transform="translate(254, 8) rotate(-12)">
              <rect x="0" y="0" width="20" height="20" rx="6" fill="#FF9624" stroke="#1E222D" strokeWidth="2.8" />
              <rect x="2" y="4" width="16" height="3.2" fill="#E04848" />
              <circle cx="12" cy="12" r="1.8" fill="#1E222D" />
              <circle cx="16" cy="12" r="1.8" fill="#1E222D" />
            </g>

            {/* Bold Architectural Display Wordmark with offset shadow */}
            <text
              x="180"
              y="95"
              textAnchor="middle"
              fill="#1E222D"
              opacity="0.14"
              fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
              fontWeight="800"
              fontSize="74"
              letterSpacing="4"
              transform="translate(4, 5)"
            >
              ROPER
            </text>
            <text
              x="180"
              y="95"
              textAnchor="middle"
              fill="#1E222D"
              fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
              fontWeight="800"
              fontSize="74"
              letterSpacing="4"
            >
              ROPER
            </text>
            {/* Crisp Chinese subtitle integrated cleanly */}
            <text
              x="180"
              y="120"
              textAnchor="middle"
              fill="#4A5163"
              fontFamily="Plus Jakarta Sans, PingFang SC, sans-serif"
              fontWeight="700"
              fontSize="16"
              letterSpacing="5"
            >
              一指绳索跑酷
            </text>
          </svg>

          {/* Quiet progress metadata (zero-pill unboxed text) */}
          {clearedCount > 0 && (
            <p className="mt-2 text-xs sm:text-sm font-semibold text-[#4A5163] font-mono-num">
              已通关 {clearedCount} / {totalLevels} 关 · 最高解锁第 {highestUnlocked} 关
            </p>
          )}

          {/* Primary CTA + Secondary Level Select */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStart();
              }}
              className="pointer-events-auto inline-flex items-center gap-2.5 rounded-xl border-2 border-[#1E222D] bg-[#FF8A1E] px-7 py-3 text-base font-bold text-[#1E222D] shadow-[0_5px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_#1E222D] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-[#1E222D]">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
              <span>{clearedCount > 0 ? '继续冒险' : '开始游戏'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenLevels();
              }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-xl border-2 border-[#1E222D] bg-[#F7F3EA] px-5 py-3 text-base font-bold text-[#1E222D] shadow-[0_5px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_#1E222D] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>选择关卡</span>
            </button>
          </div>
        </div>

        {/* Quiet Audio Toggle pinned top-right */}
        <button
          type="button"
          tabIndex={-1}
          aria-label={muted ? '开启音效' : '静音'}
          title={muted ? '开启音效 (M)' : '静音 (M)'}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          className="pointer-events-auto absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#1E222D] bg-[#F7F3EA] text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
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
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </button>
      </div>

      {/* Single flat borderless bottom control-hint line */}
      <div className="flex justify-center">
        <p className="text-xs sm:text-sm font-semibold text-[#3C4357] tracking-wide hud-text-outline">
          空格 / 点击 跳跃与荡绳 · P / Esc 暂停 · R 重开 · M 静音
        </p>
      </div>
    </div>
  );
};

import React from 'react';
import { CHAPTER_THEMES, LEVELS } from '../game/levels';
import { HudSnapshot, RunSummary, SaveProgress } from '../game/types';

interface PauseModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onOpenLevels: () => void;
  onBackTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  hud,
  onResume,
  onRestart,
  onOpenLevels,
  onBackTitle,
}) => {
  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(30, 34, 45, 0.42)' }}
      role="dialog"
      aria-modal="true"
      aria-label="游戏已暂停"
    >
      <div className="w-full max-w-sm rounded-2xl border-2 border-[#1E222D] bg-[#F7F3EA] p-6 shadow-[0_8px_0_#1E222D]">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-extrabold text-[#1E222D]">游戏暂停</h2>
          <span className="font-mono-num text-sm font-bold text-[#565E73]">
            第 {String(hud.levelId).padStart(2, '0')} 关 · {hud.levelTitle}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#1E222D]/12 py-4 text-center">
          <div>
            <div className="text-xs font-semibold text-[#565E73]">已收集金币</div>
            <div className="mt-1 font-mono-num text-lg font-bold text-[#1E222D]">
              {hud.coinsCollected}/{hud.totalCoins}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#565E73]">当前用时</div>
            <div className="mt-1 font-mono-num text-lg font-bold text-[#1E222D]">
              {hud.elapsedTime.toFixed(1)}s
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#565E73]">本关重试</div>
            <div className="mt-1 font-mono-num text-lg font-bold text-[#1E222D]">{hud.retries}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onResume();
            }}
            className="w-full rounded-xl border-2 border-[#1E222D] bg-[#FF8A1E] py-3 text-base font-bold text-[#1E222D] shadow-[0_4px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
          >
            继续游戏
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="rounded-xl border-2 border-[#1E222D] bg-white py-2.5 text-sm font-bold text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
            >
              重新开始
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenLevels();
              }}
              className="rounded-xl border-2 border-[#1E222D] bg-white py-2.5 text-sm font-bold text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
            >
              选择关卡
            </button>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onBackTitle();
            }}
            className="mt-1 py-2 text-sm font-semibold text-[#565E73] hover:text-[#1E222D] transition-colors cursor-pointer"
          >
            返回标题画面
          </button>
        </div>
      </div>
    </div>
  );
};

interface OutcomeModalProps {
  summary: RunSummary;
  onPrimaryAction: () => void;
  onReplayLevel: () => void;
  onOpenLevels: () => void;
  onBackTitle: () => void;
}

export const OutcomeModal: React.FC<OutcomeModalProps> = ({
  summary,
  onPrimaryAction,
  onReplayLevel,
  onOpenLevels,
  onBackTitle,
}) => {
  const isVictory = summary.outcome === 'victory' || summary.outcome === 'all_clear';
  const isAllClear = summary.outcome === 'all_clear';

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(30, 34, 45, 0.44)' }}
      role="dialog"
      aria-modal="true"
      aria-label={isAllClear ? '全部通关' : isVictory ? '关卡通过' : '挑战失败'}
    >
      <div className="w-full max-w-sm rounded-2xl border-2 border-[#1E222D] bg-[#F7F3EA] p-6 shadow-[0_8px_0_#1E222D]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-mono-num text-xs font-bold text-[#565E73]">
              第 {String(summary.levelId).padStart(2, '0')} 关 · {summary.levelTitle}
            </div>
            <h2 className="mt-0.5 font-display text-2xl font-extrabold text-[#1E222D]">
              {isAllClear ? '全部关卡征服' : isVictory ? '关卡通过' : '失足坠落'}
            </h2>
          </div>

          {/* Outcome world-matched SVG emblem */}
          {isVictory ? (
            <svg viewBox="0 0 40 40" className="h-11 w-11 shrink-0">
              <circle cx="20" cy="20" r="18" fill="#F7C948" stroke="#1E222D" strokeWidth="2.6" />
              <path
                d="M12.5 20.5l5 5 10.5-11"
                fill="none"
                stroke="#1E222D"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 40 40" className="h-11 w-11 shrink-0">
              <circle cx="20" cy="20" r="18" fill="#E04848" stroke="#1E222D" strokeWidth="2.6" />
              <path
                d="M14 14l12 12M26 14l-12 12"
                fill="none"
                stroke="#F7F3EA"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>

        {/* Stat tiles (2-3 tabular-nums metrics) */}
        <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#1E222D]/12 py-4 text-center">
          {isVictory ? (
            <>
              <div>
                <div className="text-xs font-semibold text-[#565E73]">通关用时</div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#1E222D]">
                  {summary.clearTime.toFixed(1)}s
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#565E73]">
                  {summary.isNewBest ? '新纪录' : '最佳纪录'}
                </div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#1FA88A]">
                  {(summary.bestTime ?? summary.clearTime).toFixed(1)}s
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#565E73]">本关重试</div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#1E222D]">
                  {summary.retries}
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="text-xs font-semibold text-[#565E73]">已收集金币</div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#1E222D]">
                  {summary.coinsCollected}/{summary.totalCoins}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#565E73]">存活用时</div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#1E222D]">
                  {summary.clearTime.toFixed(1)}s
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#565E73]">本关重试</div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#1E222D]">
                  {summary.retries}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onPrimaryAction();
            }}
            className="w-full rounded-xl border-2 border-[#1E222D] bg-[#FF8A1E] py-3 text-base font-bold text-[#1E222D] shadow-[0_4px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
          >
            {isAllClear ? '从第 1 关再玩' : isVictory ? '下一关' : '再试一次'}
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            {isVictory ? (
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onReplayLevel();
                }}
                className="rounded-xl border-2 border-[#1E222D] bg-white py-2.5 text-sm font-bold text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
              >
                重玩本关
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenLevels();
                }}
                className="rounded-xl border-2 border-[#1E222D] bg-white py-2.5 text-sm font-bold text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
              >
                选择关卡
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onBackTitle();
              }}
              className="rounded-xl border-2 border-[#1E222D] bg-white py-2.5 text-sm font-bold text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
            >
              返回标题
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface LevelSelectModalProps {
  progress: SaveProgress;
  currentLevelId: number;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  progress,
  currentLevelId,
  onSelectLevel,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(30, 34, 45, 0.48)' }}
      role="dialog"
      aria-modal="true"
      aria-label="选择关卡"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-2xl border-2 border-[#1E222D] bg-[#F7F3EA] p-6 shadow-[0_8px_0_#1E222D]">
        <div className="flex items-center justify-between gap-4 border-b border-[#1E222D]/12 pb-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#1E222D]">选择关卡</h2>
            <p className="mt-0.5 text-xs font-semibold text-[#565E73] font-mono-num">
              已通关 {progress.clearedLevels.length} / {LEVELS.length} 关 · 收集每关全部金币解锁下一关
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭关卡选择"
            onClick={(e) => {
              e.currentTarget.blur();
              onClose();
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1E222D] bg-white text-[#1E222D] shadow-[0_3px_0_#1E222D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto pr-1 py-1">
          {LEVELS.map((lvl) => {
            const unlocked = lvl.id <= progress.highestUnlockedLevel;
            const cleared = progress.clearedLevels.includes(lvl.id);
            const best = progress.bestTimes[lvl.id];
            const isCurrent = lvl.id === currentLevelId;
            const theme = CHAPTER_THEMES[lvl.chapter];

            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                aria-label={`第 ${lvl.id} 关 ${lvl.title}${unlocked ? '' : '（未解锁）'}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectLevel(lvl.id);
                }}
                className={`flex flex-col items-start justify-between rounded-xl border-2 p-3 text-left transition-transform duration-150 ${
                  unlocked
                    ? isCurrent
                      ? 'border-[#1E222D] bg-[#FFF4E0] shadow-[0_3px_0_#1E222D] hover:-translate-y-0.5 cursor-pointer'
                      : 'border-[#1E222D] bg-white shadow-[0_3px_0_#1E222D] hover:-translate-y-0.5 cursor-pointer'
                    : 'border-[#1E222D]/20 bg-[#EAE4D6] text-[#1E222D]/40 cursor-not-allowed'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono-num text-sm font-extrabold">
                    {String(lvl.id).padStart(2, '0')}
                  </span>
                  {cleared ? (
                    <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#1FA88A]" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : !unlocked ? (
                    <svg viewBox="0 0 20 20" className="h-4 w-4 opacity-50" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <span className="text-[11px] font-bold" style={{ color: theme.accent }}>
                      {theme.name}
                    </span>
                  )}
                </div>

                <div className="mt-2 font-bold text-sm truncate w-full">{lvl.title}</div>
                <div className="mt-1 font-mono-num text-[11px] font-semibold opacity-70">
                  {best !== undefined ? `最佳 ${best.toFixed(1)}s` : unlocked ? `${lvl.coins.length} 金币` : '待解锁'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

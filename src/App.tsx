/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { LevelSelectModal, OutcomeModal, PauseModal } from './components/GameModals';
import { TitleOverlay } from './components/TitleOverlay';
import { audioEngine } from './game/audio';
import { getLevelById, LEVELS } from './game/levels';
import { computeDemoInput, createWorld, stepSimulation } from './game/physics';
import { renderWorld } from './game/renderer';
import { loadProgress, recordLevelClear, saveProgress } from './game/storage';
import {
  GameScreenState,
  HudSnapshot,
  InputState,
  RunSummary,
  SaveProgress,
  SimWorld,
} from './game/types';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const initialProgress = useRef<SaveProgress>(loadProgress());
  const autostart = useRef<boolean>(shouldAutostart());

  const [screen, setScreen] = useState<GameScreenState>(autostart.current ? 'playing' : 'title');
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [progress, setProgress] = useState<SaveProgress>(initialProgress.current);
  const [currentLevelId, setCurrentLevelId] = useState<number>(
    autostart.current ? 1 : Math.min(initialProgress.current.highestUnlockedLevel, LEVELS.length)
  );
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => {
    const startLvl = getLevelById(
      autostart.current ? 1 : Math.min(initialProgress.current.highestUnlockedLevel, LEVELS.length)
    );
    return {
      levelId: startLvl.id,
      levelTitle: startLvl.title,
      levelSubtitle: startLvl.subtitle,
      coinsCollected: 0,
      totalCoins: startLvl.coins.length,
      elapsedTime: 0,
      retries: 0,
      bestTime: initialProgress.current.bestTimes[startLvl.id] ?? null,
      tutorialHint: startLvl.tutorialHint,
    };
  });

  // Mutable refs for 60fps simulation decoupled from React reconciliation
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef<GameScreenState>(screen);
  const showLevelSelectRef = useRef<boolean>(showLevelSelect);
  const progressRef = useRef<SaveProgress>(progress);
  const levelIdRef = useRef<number>(currentLevelId);
  const retriesRef = useRef<number>(0);
  const worldRef = useRef<SimWorld>(createWorld(getLevelById(1)));
  const viewportRef = useRef<{ w: number; h: number }>({ w: 1280, h: 720 });

  // Unified input state separating continuous held vs edge-triggered actions
  const keysHeldRef = useRef<Set<string>>(new Set());
  const pointerHeldRef = useRef<boolean>(false);
  const prevCombinedHeldRef = useRef<boolean>(false);
  const pendingPressRef = useRef<boolean>(false);
  const pendingReleaseRef = useRef<boolean>(false);

  // Sync mute state into audio engine
  useEffect(() => {
    audioEngine.setMuted(progress.muted);
  }, [progress.muted]);

  // Mirror state machine to document.body.dataset.state
  useEffect(() => {
    screenRef.current = screen;
    document.body.dataset.state = screen;
  }, [screen]);

  useEffect(() => {
    showLevelSelectRef.current = showLevelSelect;
  }, [showLevelSelect]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  const clearInputs = useCallback(() => {
    keysHeldRef.current.clear();
    pointerHeldRef.current = false;
    prevCombinedHeldRef.current = false;
    pendingPressRef.current = false;
    pendingReleaseRef.current = false;
  }, []);

  const syncHudSnapshot = useCallback((world: SimWorld) => {
    setHud({
      levelId: world.level.id,
      levelTitle: world.level.title,
      levelSubtitle: world.level.subtitle,
      coinsCollected: world.coinsCollected,
      totalCoins: world.totalCoins,
      elapsedTime: world.elapsedTime,
      retries: retriesRef.current,
      bestTime: progressRef.current.bestTimes[world.level.id] ?? null,
      tutorialHint: world.level.tutorialHint,
    });
  }, []);

  const startLevel = useCallback(
    (levelId: number, resetRetries = true) => {
      audioEngine.unlock();
      const lvl = getLevelById(levelId);
      levelIdRef.current = lvl.id;
      setCurrentLevelId(lvl.id);
      if (resetRetries) {
        retriesRef.current = 0;
      } else {
        retriesRef.current += 1;
      }
      clearInputs();
      const freshWorld = createWorld(lvl);
      worldRef.current = freshWorld;
      setRunSummary(null);
      setShowLevelSelect(false);
      // Immediately mirror state on frame 0
      document.body.dataset.state = 'playing';
      screenRef.current = 'playing';
      setScreen('playing');
      syncHudSnapshot(freshWorld);
    },
    [clearInputs, syncHudSnapshot]
  );

  const startFromTitle = useCallback(() => {
    const targetLevel =
      progressRef.current.clearedLevels.length >= LEVELS.length
        ? 1
        : Math.min(progressRef.current.highestUnlockedLevel, LEVELS.length);
    startLevel(targetLevel, true);
  }, [startLevel]);

  const restartCurrentLevel = useCallback(() => {
    startLevel(levelIdRef.current, false);
  }, [startLevel]);

  const pauseGame = useCallback(() => {
    if (screenRef.current !== 'playing') return;
    clearInputs();
    document.body.dataset.state = 'paused';
    screenRef.current = 'paused';
    setScreen('paused');
    syncHudSnapshot(worldRef.current);
  }, [clearInputs, syncHudSnapshot]);

  const resumeGame = useCallback(() => {
    if (screenRef.current !== 'paused') return;
    clearInputs();
    setShowLevelSelect(false);
    document.body.dataset.state = 'playing';
    screenRef.current = 'playing';
    setScreen('playing');
  }, [clearInputs]);

  const returnToTitle = useCallback(() => {
    clearInputs();
    setRunSummary(null);
    setShowLevelSelect(false);
    worldRef.current = createWorld(getLevelById(1));
    document.body.dataset.state = 'title';
    screenRef.current = 'title';
    setScreen('title');
  }, [clearInputs]);

  const toggleMute = useCallback(() => {
    setProgress((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveProgress(next);
      return next;
    });
  }, []);

  const handleOutcomePrimary = useCallback(() => {
    if (!runSummary) return;
    if (runSummary.outcome === 'victory') {
      const nextId = Math.min(LEVELS.length, runSummary.levelId + 1);
      startLevel(nextId, true);
    } else if (runSummary.outcome === 'all_clear') {
      startLevel(1, true);
    } else {
      startLevel(runSummary.levelId, false);
    }
  }, [runSummary, startLevel]);

  // Keep latest callbacks in refs so the mounted canvas/loop effect never tears down
  const callbacksRef = useRef({
    startFromTitle,
    restartCurrentLevel,
    pauseGame,
    resumeGame,
    toggleMute,
    handleOutcomePrimary,
    clearInputs,
    syncHudSnapshot,
  });

  useEffect(() => {
    callbacksRef.current = {
      startFromTitle,
      restartCurrentLevel,
      pauseGame,
      resumeGame,
      toggleMute,
      handleOutcomePrimary,
      clearInputs,
      syncHudSnapshot,
    };
  }, [
    startFromTitle,
    restartCurrentLevel,
    pauseGame,
    resumeGame,
    toggleMute,
    handleOutcomePrimary,
    clearInputs,
    syncHudSnapshot,
  ]);

  // Mount Canvas ResizeObserver + 60fps simulation loop ONCE
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize world for autostart or title demo
    if (autostart.current) {
      document.body.dataset.state = 'playing';
      worldRef.current = createWorld(getLevelById(1));
    } else {
      document.body.dataset.state = 'title';
      worldRef.current = createWorld(getLevelById(1));
    }

    let needsRedraw = true;

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      viewportRef.current = { w, h };
      needsRedraw = true;
    };

    updateCanvasSize();
    const ro = new ResizeObserver(updateCanvasSize);
    ro.observe(container);

    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAccum = 0;
    let lastCoins = -1;
    let lastDrawnScreen: GameScreenState | null = null;

    const frame = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      const activeScreen = screenRef.current;
      const world = worldRef.current;

      if (activeScreen !== lastDrawnScreen) {
        needsRedraw = true;
        lastDrawnScreen = activeScreen;
      }

      if (activeScreen === 'title') {
        const demoInput = computeDemoInput(world);
        stepSimulation(world, dt, demoInput, { demoMode: true });
        needsRedraw = true;
      } else if (activeScreen === 'playing') {
        const combinedHeld = keysHeldRef.current.size > 0 || pointerHeldRef.current;
        const justPressed = pendingPressRef.current || (combinedHeld && !prevCombinedHeldRef.current);
        const justReleased = pendingReleaseRef.current || (!combinedHeld && prevCombinedHeldRef.current);

        const input: InputState = {
          held: combinedHeld,
          justPressed,
          justReleased,
        };

        prevCombinedHeldRef.current = combinedHeld;
        pendingPressRef.current = false;
        pendingReleaseRef.current = false;

        stepSimulation(world, dt, input);
        needsRedraw = true;

        // Emit procedural Web Audio sound events
        for (const ev of world.events) {
          audioEngine.play(ev);
        }

        // Throttled HUD update (10Hz for timer, instant on coin pickup)
        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.1 || world.coinsCollected !== lastCoins) {
          hudSyncAccum = 0;
          lastCoins = world.coinsCollected;
          callbacksRef.current.syncHudSnapshot(world);
        }

        // Handle victory / defeat completion beats
        if (world.status === 'victory_done') {
          const { next, isNewBest, bestTime } = recordLevelClear(
            progressRef.current,
            world.level.id,
            world.elapsedTime,
            LEVELS.length
          );
          progressRef.current = next;
          setProgress(next);

          const isAllClear = world.level.id >= LEVELS.length;
          const summary: RunSummary = {
            outcome: isAllClear ? 'all_clear' : 'victory',
            levelId: world.level.id,
            levelTitle: world.level.title,
            coinsCollected: world.coinsCollected,
            totalCoins: world.totalCoins,
            clearTime: world.elapsedTime,
            bestTime,
            isNewBest,
            retries: retriesRef.current,
            totalLevels: LEVELS.length,
          };
          callbacksRef.current.clearInputs();
          setRunSummary(summary);
          document.body.dataset.state = 'gameover';
          screenRef.current = 'gameover';
          setScreen('gameover');
        } else if (world.status === 'defeat_done') {
          const summary: RunSummary = {
            outcome: 'defeat',
            levelId: world.level.id,
            levelTitle: world.level.title,
            coinsCollected: world.coinsCollected,
            totalCoins: world.totalCoins,
            clearTime: world.elapsedTime,
            bestTime: progressRef.current.bestTimes[world.level.id] ?? null,
            isNewBest: false,
            retries: retriesRef.current,
            totalLevels: LEVELS.length,
          };
          callbacksRef.current.clearInputs();
          setRunSummary(summary);
          document.body.dataset.state = 'gameover';
          screenRef.current = 'gameover';
          setScreen('gameover');
        }
      }

      if (needsRedraw) {
        renderWorld(
          ctx,
          world,
          viewportRef.current.w,
          viewportRef.current.h,
          activeScreen === 'title'
        );
        needsRedraw = false;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  // Unified Keyboard & Focus-Loss Hygiene
  useEffect(() => {
    const isActionKey = (code: string) =>
      code === 'Space' || code === 'ArrowUp' || code === 'KeyW';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        e.preventDefault();
      }

      if (e.repeat) return;

      if (e.code === 'KeyM') {
        callbacksRef.current.toggleMute();
        return;
      }

      if (showLevelSelectRef.current) {
        if (e.code === 'Escape') {
          setShowLevelSelect(false);
        }
        return;
      }

      const activeScreen = screenRef.current;

      if (activeScreen === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          callbacksRef.current.startFromTitle();
        }
        return;
      }

      if (activeScreen === 'paused') {
        if (e.code === 'Escape' || e.code === 'KeyP') {
          callbacksRef.current.resumeGame();
        } else if (e.code === 'KeyR') {
          callbacksRef.current.restartCurrentLevel();
        }
        return;
      }

      if (activeScreen === 'gameover') {
        if (e.code === 'Enter' || e.code === 'Space') {
          callbacksRef.current.handleOutcomePrimary();
        } else if (e.code === 'KeyR') {
          callbacksRef.current.restartCurrentLevel();
        }
        return;
      }

      // Playing state
      if (e.code === 'Escape' || e.code === 'KeyP') {
        callbacksRef.current.pauseGame();
        return;
      }
      if (e.code === 'KeyR') {
        callbacksRef.current.restartCurrentLevel();
        return;
      }
      if (isActionKey(e.code)) {
        audioEngine.unlock();
        if (keysHeldRef.current.size === 0 && !pointerHeldRef.current) {
          pendingPressRef.current = true;
        }
        keysHeldRef.current.add(e.code);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (isActionKey(e.code)) {
        const hadKeys = keysHeldRef.current.size > 0;
        keysHeldRef.current.delete(e.code);
        if (hadKeys && keysHeldRef.current.size === 0 && !pointerHeldRef.current) {
          pendingReleaseRef.current = true;
        }
      }
    };

    const onBlurOrHidden = () => {
      callbacksRef.current.clearInputs();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        callbacksRef.current.clearInputs();
      }
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlurOrHidden);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlurOrHidden);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const handleCanvasPointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (screenRef.current !== 'playing') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    audioEngine.unlock();
    if (!pointerHeldRef.current && keysHeldRef.current.size === 0) {
      pendingPressRef.current = true;
    }
    pointerHeldRef.current = true;
  }, []);

  const handleCanvasPointerUp = useCallback(() => {
    if (pointerHeldRef.current) {
      pointerHeldRef.current = false;
      if (keysHeldRef.current.size === 0) {
        pendingReleaseRef.current = true;
      }
    }
  }, []);

  return (
    <main className="relative h-full w-full overflow-hidden select-none">
      {/* Isolated Canvas Mount — never re-renders on HUD state ticks */}
      <div ref={containerRef} className="fixed inset-0">
        <canvas
          ref={canvasRef}
          data-testid="game-canvas"
          onPointerDown={handleCanvasPointerDown}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          onPointerLeave={handleCanvasPointerUp}
          className="block h-full w-full cursor-pointer"
        />
      </div>

      {/* Title Screen Shell */}
      {screen === 'title' && (
        <TitleOverlay
          clearedCount={progress.clearedLevels.length}
          totalLevels={LEVELS.length}
          highestUnlocked={progress.highestUnlockedLevel}
          muted={progress.muted}
          onStart={startFromTitle}
          onOpenLevels={() => setShowLevelSelect(true)}
          onToggleMute={toggleMute}
        />
      )}

      {/* Active Gameplay HUD */}
      {screen === 'playing' && (
        <GameHud
          hud={hud}
          muted={progress.muted}
          onToggleMute={toggleMute}
          onRestart={restartCurrentLevel}
          onPause={pauseGame}
        />
      )}

      {/* Pause Modal */}
      {screen === 'paused' && !showLevelSelect && (
        <PauseModal
          hud={hud}
          onResume={resumeGame}
          onRestart={restartCurrentLevel}
          onOpenLevels={() => setShowLevelSelect(true)}
          onBackTitle={returnToTitle}
        />
      )}

      {/* Victory / Defeat Modal */}
      {screen === 'gameover' && runSummary && !showLevelSelect && (
        <OutcomeModal
          summary={runSummary}
          onPrimaryAction={handleOutcomePrimary}
          onReplayLevel={() => startLevel(runSummary.levelId, true)}
          onOpenLevels={() => setShowLevelSelect(true)}
          onBackTitle={returnToTitle}
        />
      )}

      {/* Level Select Modal */}
      {showLevelSelect && (
        <LevelSelectModal
          progress={progress}
          currentLevelId={currentLevelId}
          onSelectLevel={(id) => startLevel(id, true)}
          onClose={() => setShowLevelSelect(false)}
        />
      )}
    </main>
  );
}

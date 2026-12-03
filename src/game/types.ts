export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type GameOverOutcome = 'victory' | 'defeat' | 'all_clear' | null;

export interface LevelTheme {
  name: string;
  skyTop: string;
  skyBottom: string;
  gridLine: string;
  monolithFar: string;
  monolithNear: string;
  blockFill: string;
  blockTop: string;
  blockShadow: string;
  accent: string;
}

export interface RectPlatform {
  x: number;
  y: number;
  w: number;
  h: number;
  oneWay?: boolean;
}

export interface BouncePad {
  x: number;
  y: number;
  w: number;
  h: number;
  power?: number;
  compress?: number;
}

export interface CrumbleBlock {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  state: 'solid' | 'shaking' | 'broken';
  timer: number;
}

export interface SpikeHazard {
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'up' | 'down' | 'left' | 'right';
}

export interface MovingPlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  endX: number;
  endY: number;
  speed: number;
  phase?: number;
}

export interface MovingPlatformRuntime extends MovingPlatformDef {
  currX: number;
  currY: number;
  prevX: number;
  prevY: number;
  elapsed: number;
}

export interface SawDef {
  id: string;
  x: number;
  y: number;
  endX: number;
  endY: number;
  radius: number;
  speed: number;
  phase?: number;
}

export interface SawRuntime extends SawDef {
  currX: number;
  currY: number;
  angle: number;
  elapsed: number;
}

export interface GrappleHook {
  id: string;
  x: number;
  y: number;
  radius: number;
  pulse?: number;
}

export interface CoinItem {
  id: string;
  x: number;
  y: number;
  collected: boolean;
  bobPhase: number;
  collectAnim: number;
}

export interface LevelDefinition {
  id: number;
  title: string;
  subtitle: string;
  chapter: number;
  width: number;
  height: number;
  spawn: { x: number; y: number; dir: 1 | -1 };
  deathY: number;
  platforms: RectPlatform[];
  bouncePads: BouncePad[];
  crumbleBlocks: Omit<CrumbleBlock, 'state' | 'timer'>[];
  spikes: SpikeHazard[];
  movingPlatforms: MovingPlatformDef[];
  saws: SawDef[];
  hooks: GrappleHook[];
  coins: { id: string; x: number; y: number }[];
  tutorialHint?: string;
}

export interface InputState {
  held: boolean;
  justPressed: boolean;
  justReleased: boolean;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  dir: 1 | -1;
  grounded: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  airTime: number;
  // Grapple state
  hookId: string | null;
  ropeLength: number;
  ropeAngle: number;
  angularVel: number;
  lastHookId: string | null;
  hookCooldown: number;
  nearestHookId: string | null;
  // Animation & juice
  scaleX: number;
  scaleY: number;
  walkDistance: number;
  blinkTimer: number;
  hitFlash: number;
  alive: boolean;
  deadTimer: number;
  trail: { x: number; y: number; alpha: number }[];
}

export type ParticleKind = 'dust' | 'spark' | 'coin' | 'shatter' | 'confetti' | 'ring';

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  rotation: number;
  vRot: number;
  kind: ParticleKind;
}

export type SoundEvent =
  | { type: 'jump' }
  | { type: 'land' }
  | { type: 'turn' }
  | { type: 'hook' }
  | { type: 'release' }
  | { type: 'coin'; combo: number }
  | { type: 'bounce' }
  | { type: 'crumble' }
  | { type: 'death' }
  | { type: 'victory' };

export interface SimWorld {
  level: LevelDefinition;
  theme: LevelTheme;
  player: PlayerState;
  crumbleBlocks: CrumbleBlock[];
  movingPlatforms: MovingPlatformRuntime[];
  saws: SawRuntime[];
  bouncePads: BouncePad[];
  hooks: GrappleHook[];
  coins: CoinItem[];
  particles: Particle[];
  particleCursor: number;
  // Timing & feel
  elapsedTime: number;
  simTime: number;
  hitstopTimer: number;
  trauma: number;
  victoryTimer: number;
  defeatTimer: number;
  status: 'active' | 'victory_beat' | 'victory_done' | 'defeat_beat' | 'defeat_done';
  coinsCollected: number;
  totalCoins: number;
  comboCount: number;
  comboTimer: number;
  // Camera
  camX: number;
  camY: number;
  // Events emitted during the step for Web Audio
  events: SoundEvent[];
}

export interface HudSnapshot {
  levelId: number;
  levelTitle: string;
  levelSubtitle: string;
  coinsCollected: number;
  totalCoins: number;
  elapsedTime: number;
  retries: number;
  bestTime: number | null;
  tutorialHint?: string;
}

export interface RunSummary {
  outcome: Exclude<GameOverOutcome, null>;
  levelId: number;
  levelTitle: string;
  coinsCollected: number;
  totalCoins: number;
  clearTime: number;
  bestTime: number | null;
  isNewBest: boolean;
  retries: number;
  totalLevels: number;
}

export interface SaveProgress {
  highestUnlockedLevel: number;
  bestTimes: Record<number, number>;
  clearedLevels: number[];
  muted: boolean;
}

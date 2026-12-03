import { LevelDefinition, LevelTheme } from './types';

export const TILE = 48;

export const CHAPTER_THEMES: Record<number, LevelTheme> = {
  1: {
    name: '日光砂岩',
    skyTop: '#F7F3EA',
    skyBottom: '#EAE2D2',
    gridLine: 'rgba(42, 47, 61, 0.045)',
    monolithFar: '#E3DAC8',
    monolithNear: '#D9CEB8',
    blockFill: '#2A2F3D',
    blockTop: '#3C4357',
    blockShadow: 'rgba(30, 34, 45, 0.14)',
    accent: '#FF8A1E',
  },
  2: {
    name: '晨雾青瓷',
    skyTop: '#EEF5F1',
    skyBottom: '#DCE9E2',
    gridLine: 'rgba(30, 52, 48, 0.05)',
    monolithFar: '#D2E2D9',
    monolithNear: '#C3D7CC',
    blockFill: '#213438',
    blockTop: '#304C52',
    blockShadow: 'rgba(22, 40, 44, 0.14)',
    accent: '#1FA88A',
  },
  3: {
    name: '落日陶土',
    skyTop: '#FAF0E6',
    skyBottom: '#EED9C7',
    gridLine: 'rgba(66, 39, 32, 0.05)',
    monolithFar: '#E6CCBA',
    monolithNear: '#D9B9A3',
    blockFill: '#38262B',
    blockTop: '#51373F',
    blockShadow: 'rgba(46, 26, 30, 0.15)',
    accent: '#E86A33',
  },
  4: {
    name: '暮色石板',
    skyTop: '#EAEFF6',
    skyBottom: '#D6DFEC',
    gridLine: 'rgba(31, 41, 61, 0.055)',
    monolithFar: '#CAD5E6',
    monolithNear: '#B8C6DC',
    blockFill: '#1E2538',
    blockTop: '#2E3954',
    blockShadow: 'rgba(20, 26, 44, 0.16)',
    accent: '#3B7DDD',
  },
};

const rect = (c: number, r: number, w: number, h: number, oneWay?: boolean) => ({
  x: c * TILE,
  y: r * TILE,
  w: w * TILE,
  h: h * TILE,
  ...(oneWay ? { oneWay: true } : {}),
});

const pt = (c: number, r: number) => ({
  x: c * TILE + TILE * 0.5,
  y: r * TILE + TILE * 0.5,
});

export const LEVELS: LevelDefinition[] = [
  // =========================================================================
  // LEVEL 1: First Swing — Safe walled runway, small step, 1 grapple canyon
  // =========================================================================
  {
    id: 1,
    title: '初试绳索',
    subtitle: '跳跃 · 折返 · 摆荡',
    chapter: 1,
    width: 24 * TILE,
    height: 14 * TILE,
    spawn: { x: 3.5 * TILE, y: 8.8 * TILE, dir: 1 },
    deathY: 13.5 * TILE,
    tutorialHint: '短按空格或点击跳跃 · 空中靠近圆环按住即可荡绳',
    platforms: [
      // Left boundary wall
      rect(0, 2.5, 1, 9.8),
      // Starting safe runway (cols 1..7, row 10)
      rect(1, 10, 7, 2.3),
      // Low step wall at col 7, row 9 — keeps idle player safely bouncing back & forth!
      rect(7, 9, 1, 1),
      // Right landing plateau across the grapple canyon
      rect(13, 10, 9, 2.3),
      // Right boundary wall
      rect(22, 2.5, 1, 9.8),
      // Elevated bonus shelf on the right (2.3 tiles above right plateau)
      rect(16, 7.7, 5, 0.6, true),
    ],
    bouncePads: [],
    crumbleBlocks: [],
    spikes: [],
    movingPlatforms: [],
    saws: [],
    hooks: [
      { id: 'h1-1', ...pt(10, 5.2), radius: 178 },
    ],
    coins: [
      { id: 'c1-1', ...pt(10, 7.1) },
      { id: 'c1-2', ...pt(14.5, 8.8) },
      { id: 'c1-3', ...pt(18.5, 6.4) },
    ],
  },

  // =========================================================================
  // LEVEL 2: Twin Arcs — Two consecutive swings across wide sunny chasm
  // =========================================================================
  {
    id: 2,
    title: '双弧飞跃',
    subtitle: '连续摆荡与松手时机',
    chapter: 1,
    width: 28 * TILE,
    height: 14 * TILE,
    spawn: { x: 2.5 * TILE, y: 8.8 * TILE, dir: 1 },
    deathY: 13.6 * TILE,
    tutorialHint: '在摆荡上升段松手，利用切线惯性飞向下一圆环',
    platforms: [
      rect(0, 1, 1, 12),
      rect(1, 10, 5, 3),
      rect(5, 9.1, 1, 0.9),
      // Mid small rest island
      rect(12, 10, 3, 3),
      // Far right island
      rect(21, 9, 6, 4),
      rect(27, 1, 1, 12),
    ],
    bouncePads: [],
    crumbleBlocks: [],
    spikes: [],
    movingPlatforms: [],
    saws: [],
    hooks: [
      { id: 'h2-1', ...pt(8.5, 5.3), radius: 176 },
      { id: 'h2-2', ...pt(17.5, 4.8), radius: 182 },
    ],
    coins: [
      { id: 'c2-1', ...pt(8.5, 7.8) },
      { id: 'c2-2', ...pt(13.0, 8.8) },
      { id: 'c2-3', ...pt(17.5, 7.4) },
      { id: 'c2-4', ...pt(23.5, 7.8) },
    ],
  },

  // =========================================================================
  // LEVEL 3: Wall Bounce — Vertical courtyard climb using turnarounds & hooks
  // =========================================================================
  {
    id: 3,
    title: '折返高庭',
    subtitle: '撞墙转向 · 阶梯攀升',
    chapter: 1,
    width: 22 * TILE,
    height: 15 * TILE,
    spawn: { x: 3 * TILE, y: 11.8 * TILE, dir: 1 },
    deathY: 14.8 * TILE,
    tutorialHint: '撞到墙壁会自动折返，借助绳索逐层攀高',
    platforms: [
      rect(0, 1.5, 1, 12.5),
      rect(21, 1.5, 1, 12.5),
      // Full ground floor
      rect(1, 13, 20, 2),
      // Mid-right ledge (one-way, 2.8 tiles above ground — reachable by jump OR rope swing!)
      rect(13, 10.2, 8, 0.7, true),
      // Upper-left ledge (one-way, 3.0 tiles above mid-right)
      rect(1, 7.2, 8.6, 0.7, true),
      // Top-right crown ledge (one-way, 2.2 tiles above upper-left)
      rect(12, 5.0, 9, 0.7, true),
    ],
    bouncePads: [],
    crumbleBlocks: [],
    spikes: [],
    movingPlatforms: [],
    saws: [],
    hooks: [
      { id: 'h3-1', ...pt(10.5, 9.2), radius: 195 },
      { id: 'h3-2', ...pt(10.5, 4.7), radius: 205 },
    ],
    coins: [
      { id: 'c3-1', ...pt(17, 11.8) },
      { id: 'c3-2', ...pt(16.5, 8.9) },
      { id: 'c3-3', ...pt(4.5, 5.9) },
      { id: 'c3-4', ...pt(16.5, 3.7) },
    ],
  },

  // =========================================================================
  // LEVEL 4: Spring Lift — Introduces Mint-Teal Bounce Pads (Chapter 2)
  // =========================================================================
  {
    id: 4,
    title: '弹簧跃升',
    subtitle: '借助弹板跃入高空',
    chapter: 2,
    width: 26 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.5 * TILE, y: 10.8 * TILE, dir: 1 },
    deathY: 14.6 * TILE,
    tutorialHint: '青色弹簧板可提供强力跃升，配合高空圆环翻越高墙',
    platforms: [
      rect(0, 1, 1, 13),
      rect(1, 12, 8, 2),
      // Tall central wall divider (cleanly cleared by bounce pad + hook)
      rect(9, 8.0, 2, 6),
      // Right lower court
      rect(11, 12, 7, 2),
      // Far right high deck
      rect(20, 8.0, 5, 6),
      rect(25, 1, 1, 13),
      // High bridge over divider
      rect(12, 5.4, 5, 0.6, true),
    ],
    bouncePads: [
      { x: 5.4 * TILE, y: 11.65 * TILE, w: 1.8 * TILE, h: 0.35 * TILE, power: -860 },
      { x: 14.8 * TILE, y: 11.65 * TILE, w: 1.8 * TILE, h: 0.35 * TILE, power: -860 },
    ],
    crumbleBlocks: [],
    spikes: [],
    movingPlatforms: [],
    saws: [],
    hooks: [
      { id: 'h4-1', ...pt(10, 4.0), radius: 185 },
      { id: 'h4-2', ...pt(18.5, 4.6), radius: 185 },
    ],
    coins: [
      { id: 'c4-1', ...pt(6.8, 7.6) },
      { id: 'c4-2', ...pt(10, 6.2) },
      { id: 'c4-3', ...pt(14.5, 4.1) },
      { id: 'c4-4', ...pt(13.5, 10.8) },
      { id: 'c4-5', ...pt(22.5, 6.7) },
    ],
  },

  // =========================================================================
  // LEVEL 5: Fragile Steps — Introduces Cracked Crumble Tiles
  // =========================================================================
  {
    id: 5,
    title: '碎裂石阶',
    subtitle: '踏足即碎 · 果断起跳',
    chapter: 2,
    width: 28 * TILE,
    height: 14 * TILE,
    spawn: { x: 2.5 * TILE, y: 8.8 * TILE, dir: 1 },
    deathY: 13.6 * TILE,
    tutorialHint: '裂纹陶砖踩踏后会在短时间内碎裂，保持节奏通过',
    platforms: [
      rect(0, 1, 1, 12),
      rect(1, 10, 5, 3),
      rect(5, 9.1, 1, 0.9),
      rect(14, 10, 3, 3),
      rect(23, 9, 4, 4),
      rect(27, 1, 1, 12),
    ],
    bouncePads: [
      { x: 14.6 * TILE, y: 9.65 * TILE, w: 1.8 * TILE, h: 0.35 * TILE, power: -780 },
    ],
    crumbleBlocks: [
      { id: 'cb5-1', x: 7.5 * TILE, y: 10 * TILE, w: 2 * TILE, h: 0.7 * TILE },
      { id: 'cb5-2', x: 10.7 * TILE, y: 10 * TILE, w: 2 * TILE, h: 0.7 * TILE },
      { id: 'cb5-3', x: 18.2 * TILE, y: 9.5 * TILE, w: 2 * TILE, h: 0.7 * TILE },
    ],
    spikes: [],
    movingPlatforms: [],
    saws: [],
    hooks: [
      { id: 'h5-1', ...pt(10.0, 5.2), radius: 175 },
      { id: 'h5-2', ...pt(20.0, 4.8), radius: 180 },
    ],
    coins: [
      { id: 'c5-1', ...pt(8.5, 8.6) },
      { id: 'c5-2', ...pt(11.7, 8.6) },
      { id: 'c5-3', ...pt(15.5, 6.2) },
      { id: 'c5-4', ...pt(19.2, 8.0) },
      { id: 'c5-5', ...pt(25.0, 7.6) },
    ],
  },

  // =========================================================================
  // LEVEL 6: Crimson Edge — Introduces Spikes & Controlled Arcs
  // =========================================================================
  {
    id: 6,
    title: '绯红尖刺',
    subtitle: '避开锋芒 · 精准落点',
    chapter: 2,
    width: 28 * TILE,
    height: 14 * TILE,
    spawn: { x: 2.5 * TILE, y: 8.8 * TILE, dir: 1 },
    deathY: 13.6 * TILE,
    tutorialHint: '避开绯红尖刺，利用绳索从高空安全掠过',
    platforms: [
      rect(0, 1, 1, 12),
      rect(1, 10, 6, 3),
      rect(6, 9.1, 1, 0.9),
      // Central spiked platform
      rect(9, 10, 8, 3),
      // Right safe plateau
      rect(20, 9.5, 7, 3.5),
      rect(27, 1, 1, 12),
      // Overhead small safe perch (2.6 tiles above platform, reachable by jump or swing)
      rect(11.5, 7.4, 3, 0.6, true),
    ],
    bouncePads: [],
    crumbleBlocks: [],
    spikes: [
      { x: 10 * TILE, y: 9.45 * TILE, w: 1.5 * TILE, h: 0.55 * TILE, orientation: 'up' },
      { x: 14.5 * TILE, y: 9.45 * TILE, w: 1.5 * TILE, h: 0.55 * TILE, orientation: 'up' },
      { x: 23 * TILE, y: 8.95 * TILE, w: 1.5 * TILE, h: 0.55 * TILE, orientation: 'up' },
    ],
    movingPlatforms: [],
    saws: [],
    hooks: [
      { id: 'h6-1', ...pt(8.5, 4.9), radius: 178 },
      { id: 'h6-2', ...pt(17.5, 4.7), radius: 182 },
    ],
    coins: [
      { id: 'c6-1', ...pt(10.7, 7.4) },
      { id: 'c6-2', ...pt(13.0, 6.1) },
      { id: 'c6-3', ...pt(13.0, 8.8) },
      { id: 'c6-4', ...pt(18.0, 7.3) },
      { id: 'c6-5', ...pt(25.5, 8.2) },
    ],
  },

  // =========================================================================
  // LEVEL 7: Pendulum Vault — 3-hook rhythmic chain (Chapter 3)
  // =========================================================================
  {
    id: 7,
    title: '钟摆回廊',
    subtitle: '三连圆环 · 空中接力',
    chapter: 3,
    width: 32 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.5 * TILE, y: 8.8 * TILE, dir: 1 },
    deathY: 14.6 * TILE,
    platforms: [
      rect(0, 1, 1, 13),
      rect(1, 10, 5, 4),
      rect(5, 9.1, 1, 0.9),
      // Narrow pillar 1
      rect(12, 10.5, 2, 3.5),
      // Narrow pillar 2
      rect(19, 10.5, 2, 3.5),
      // Final deck
      rect(26, 9, 5, 5),
      rect(31, 1, 1, 13),
    ],
    bouncePads: [],
    crumbleBlocks: [],
    spikes: [
      { x: 12.25 * TILE, y: 9.95 * TILE, w: 1.5 * TILE, h: 0.55 * TILE, orientation: 'up' },
      { x: 19.25 * TILE, y: 9.95 * TILE, w: 1.5 * TILE, h: 0.55 * TILE, orientation: 'up' },
    ],
    movingPlatforms: [],
    saws: [],
    hooks: [
      { id: 'h7-1', ...pt(9.0, 5.2), radius: 180 },
      { id: 'h7-2', ...pt(16.0, 4.6), radius: 185 },
      { id: 'h7-3', ...pt(23.0, 5.0), radius: 182 },
    ],
    coins: [
      { id: 'c7-1', ...pt(9.0, 7.8) },
      { id: 'c7-2', ...pt(13.0, 6.2) },
      { id: 'c7-3', ...pt(16.0, 7.4) },
      { id: 'c7-4', ...pt(20.0, 6.0) },
      { id: 'c7-5', ...pt(23.0, 7.6) },
      { id: 'c7-6', ...pt(28.5, 7.8) },
    ],
  },

  // =========================================================================
  // LEVEL 8: Moving Rail — Introduces Moving Platforms & Patrol Saw
  // =========================================================================
  {
    id: 8,
    title: '轨道巡航',
    subtitle: '移动平台与巡逻锯轮',
    chapter: 3,
    width: 30 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.5 * TILE, y: 9.8 * TILE, dir: 1 },
    deathY: 14.6 * TILE,
    tutorialHint: '沿虚线轨道预判锯轮与移动平台的轨迹',
    platforms: [
      rect(0, 1, 1, 13),
      rect(1, 11, 5, 3),
      rect(5, 10.1, 1, 0.9),
      rect(13, 10.5, 4, 3.5),
      rect(24, 9.5, 5, 4.5),
      rect(29, 1, 1, 13),
    ],
    bouncePads: [],
    crumbleBlocks: [],
    spikes: [],
    movingPlatforms: [
      {
        id: 'mp8-1',
        x: 7 * TILE,
        y: 10.8 * TILE,
        w: 3 * TILE,
        h: 0.7 * TILE,
        endX: 10 * TILE,
        endY: 10.8 * TILE,
        speed: 1.15,
      },
      {
        id: 'mp8-2',
        x: 18.5 * TILE,
        y: 10.2 * TILE,
        w: 3 * TILE,
        h: 0.7 * TILE,
        endX: 18.5 * TILE,
        endY: 7.2 * TILE,
        speed: 1.25,
      },
    ],
    saws: [
      {
        id: 'saw8-1',
        x: 13.5 * TILE,
        y: 7.2 * TILE,
        endX: 16.5 * TILE,
        endY: 7.2 * TILE,
        radius: 20,
        speed: 1.4,
      },
    ],
    hooks: [
      { id: 'h8-1', ...pt(11.6, 5.2), radius: 185 },
      { id: 'h8-2', ...pt(21.5, 4.5), radius: 182 },
    ],
    coins: [
      { id: 'c8-1', ...pt(9.5, 8.8) },
      { id: 'c8-2', ...pt(14.8, 9.2) },
      { id: 'c8-3', ...pt(14.8, 6.0) },
      { id: 'c8-4', ...pt(19.8, 6.0) },
      { id: 'c8-5', ...pt(22.2, 7.0) },
      { id: 'c8-6', ...pt(26.5, 8.2) },
    ],
  },

  // =========================================================================
  // LEVEL 9: Sky Spire — Vertical Tower Ascent with Springs & One-Way Decks
  // =========================================================================
  {
    id: 9,
    title: '云端尖塔',
    subtitle: '垂直攀登 · 步步高升',
    chapter: 3,
    width: 22 * TILE,
    height: 18 * TILE,
    spawn: { x: 3 * TILE, y: 14.8 * TILE, dir: 1 },
    deathY: 17.6 * TILE,
    platforms: [
      rect(0, 1, 1, 16),
      rect(21, 1, 1, 16),
      // Ground floor
      rect(1, 16, 20, 2),
      // Tier 1
      rect(13, 12.5, 8, 0.8, true),
      // Tier 2
      rect(1, 9.5, 8, 0.8, true),
      // Tier 3
      rect(12, 6.5, 9, 0.8, true),
      // Summit
      rect(2, 3.8, 7, 0.8, true),
    ],
    bouncePads: [
      { x: 17 * TILE, y: 15.65 * TILE, w: 2 * TILE, h: 0.35 * TILE, power: -850 },
      { x: 2.5 * TILE, y: 9.15 * TILE, w: 2 * TILE, h: 0.35 * TILE, power: -830 },
    ],
    crumbleBlocks: [
      { id: 'cb9-1', x: 8.5 * TILE, y: 12.5 * TILE, w: 2.5 * TILE, h: 0.7 * TILE },
    ],
    spikes: [
      { x: 9.5 * TILE, y: 15.45 * TILE, w: 2 * TILE, h: 0.55 * TILE, orientation: 'up' },
      { x: 16.5 * TILE, y: 5.95 * TILE, w: 1.5 * TILE, h: 0.55 * TILE, orientation: 'up' },
    ],
    movingPlatforms: [],
    saws: [
      {
        id: 'saw9-1',
        x: 9.5 * TILE,
        y: 8.0 * TILE,
        endX: 11.5 * TILE,
        endY: 8.0 * TILE,
        radius: 19,
        speed: 1.5,
      },
    ],
    hooks: [
      { id: 'h9-1', ...pt(10.5, 10.6), radius: 172 },
      { id: 'h9-2', ...pt(10.5, 5.2), radius: 175 },
    ],
    coins: [
      { id: 'c9-1', ...pt(15.5, 14.5) },
      { id: 'c9-2', ...pt(16.0, 11.2) },
      { id: 'c9-3', ...pt(5.5, 8.2) },
      { id: 'c9-4', ...pt(14.5, 5.2) },
      { id: 'c9-5', ...pt(10.5, 3.6) },
      { id: 'c9-6', ...pt(5.0, 2.5) },
    ],
  },

  // =========================================================================
  // LEVEL 10: Glass Gauntlet — Crumble Tiles + Springs + Crimson Trenches (Chapter 4)
  // =========================================================================
  {
    id: 10,
    title: '流璃试炼',
    subtitle: '碎砖凌空 · 连续突围',
    chapter: 4,
    width: 32 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.5 * TILE, y: 9.8 * TILE, dir: 1 },
    deathY: 14.6 * TILE,
    platforms: [
      rect(0, 1, 1, 13),
      rect(1, 11, 5, 3),
      rect(5, 10.1, 1, 0.9),
      // Mid concrete block
      rect(14, 11, 4, 3),
      // High final deck
      rect(26, 8.5, 5, 5.5),
      rect(31, 1, 1, 13),
      // Upper bonus walkway
      rect(14.5, 6.2, 3, 0.6, true),
    ],
    bouncePads: [
      { x: 15.1 * TILE, y: 10.65 * TILE, w: 1.8 * TILE, h: 0.35 * TILE, power: -840 },
    ],
    crumbleBlocks: [
      { id: 'cb10-1', x: 7.5 * TILE, y: 11 * TILE, w: 2 * TILE, h: 0.7 * TILE },
      { id: 'cb10-2', x: 10.8 * TILE, y: 10.5 * TILE, w: 2 * TILE, h: 0.7 * TILE },
      { id: 'cb10-3', x: 19.5 * TILE, y: 9.8 * TILE, w: 2 * TILE, h: 0.7 * TILE },
      { id: 'cb10-4', x: 22.8 * TILE, y: 9.2 * TILE, w: 2 * TILE, h: 0.7 * TILE },
    ],
    spikes: [
      { x: 27.5 * TILE, y: 7.95 * TILE, w: 1.5 * TILE, h: 0.55 * TILE, orientation: 'up' },
    ],
    movingPlatforms: [],
    saws: [
      {
        id: 'saw10-1',
        x: 19.5 * TILE,
        y: 6.4 * TILE,
        endX: 23.5 * TILE,
        endY: 6.4 * TILE,
        radius: 19,
        speed: 1.55,
      },
    ],
    hooks: [
      { id: 'h10-1', ...pt(10.0, 5.6), radius: 180 },
      { id: 'h10-2', ...pt(21.8, 4.3), radius: 182 },
    ],
    coins: [
      { id: 'c10-1', ...pt(8.5, 9.6) },
      { id: 'c10-2', ...pt(11.8, 8.9) },
      { id: 'c10-3', ...pt(16.0, 4.9) },
      { id: 'c10-4', ...pt(20.5, 8.3) },
      { id: 'c10-5', ...pt(23.8, 7.7) },
      { id: 'c10-6', ...pt(26.5, 7.2) },
      { id: 'c10-7', ...pt(29.8, 7.2) },
    ],
  },

  // =========================================================================
  // LEVEL 11: Clockwork Crossing — Dual Saws & Synchronized Swings
  // =========================================================================
  {
    id: 11,
    title: '发条回廊',
    subtitle: '双锯交错 · 精准节奏',
    chapter: 4,
    width: 34 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.5 * TILE, y: 9.8 * TILE, dir: 1 },
    deathY: 14.6 * TILE,
    platforms: [
      rect(0, 1, 1, 13),
      rect(1, 11, 5, 3),
      rect(5, 10.1, 1, 0.9),
      rect(13, 11, 5, 3),
      rect(27, 9.5, 6, 4.5),
      rect(33, 1, 1, 13),
    ],
    bouncePads: [
      { x: 16 * TILE, y: 10.65 * TILE, w: 1.8 * TILE, h: 0.35 * TILE, power: -830 },
    ],
    crumbleBlocks: [
      { id: 'cb11-1', x: 21.5 * TILE, y: 10.2 * TILE, w: 2.4 * TILE, h: 0.7 * TILE },
    ],
    spikes: [
      { x: 13.5 * TILE, y: 10.45 * TILE, w: 1.5 * TILE, h: 0.55 * TILE, orientation: 'up' },
    ],
    movingPlatforms: [
      {
        id: 'mp11-1',
        x: 7.5 * TILE,
        y: 10.5 * TILE,
        w: 3 * TILE,
        h: 0.7 * TILE,
        endX: 9.8 * TILE,
        endY: 8.5 * TILE,
        speed: 1.35,
      },
    ],
    saws: [
      {
        id: 'saw11-1',
        x: 10.5 * TILE,
        y: 7.2 * TILE,
        endX: 10.5 * TILE,
        endY: 11.0 * TILE,
        radius: 20,
        speed: 1.6,
      },
      {
        id: 'saw11-2',
        x: 22.7 * TILE,
        y: 5.5 * TILE,
        endX: 22.7 * TILE,
        endY: 8.8 * TILE,
        radius: 20,
        speed: 1.65,
        phase: Math.PI * 0.5,
      },
    ],
    hooks: [
      { id: 'h11-1', ...pt(9.5, 4.8), radius: 178 },
      { id: 'h11-2', ...pt(19.5, 4.8), radius: 184 },
      { id: 'h11-3', ...pt(25.2, 5.2), radius: 180 },
    ],
    coins: [
      { id: 'c11-1', ...pt(9.0, 7.4) },
      { id: 'c11-2', ...pt(15.2, 8.6) },
      { id: 'c11-3', ...pt(17.0, 5.8) },
      { id: 'c11-4', ...pt(19.5, 7.6) },
      { id: 'c11-5', ...pt(22.7, 9.0) },
      { id: 'c11-6', ...pt(25.2, 7.6) },
      { id: 'c11-7', ...pt(30.5, 8.2) },
    ],
  },

  // =========================================================================
  // LEVEL 12: Grand Finale — Master Course Combining Every Mechanic
  // =========================================================================
  {
    id: 12,
    title: '巅峰时刻',
    subtitle: '全机制终极试炼',
    chapter: 4,
    width: 38 * TILE,
    height: 16 * TILE,
    spawn: { x: 2.5 * TILE, y: 10.8 * TILE, dir: 1 },
    deathY: 15.6 * TILE,
    platforms: [
      rect(0, 1, 1, 14),
      rect(1, 12, 5, 3),
      rect(5, 11.1, 1, 0.9),
      // Mid citadel
      rect(14, 11.5, 5, 3.5),
      rect(15.5, 7.2, 3, 0.6, true),
      // Late pillar
      rect(26, 11, 3, 4),
      // Crown finish
      rect(32, 8.5, 5, 6.5),
      rect(37, 1, 1, 14),
    ],
    bouncePads: [
      { x: 14.3 * TILE, y: 11.15 * TILE, w: 1.7 * TILE, h: 0.35 * TILE, power: -850 },
      { x: 26.6 * TILE, y: 10.65 * TILE, w: 1.8 * TILE, h: 0.35 * TILE, power: -850 },
    ],
    crumbleBlocks: [
      { id: 'cb12-1', x: 7.5 * TILE, y: 11.5 * TILE, w: 2 * TILE, h: 0.7 * TILE },
      { id: 'cb12-2', x: 20.8 * TILE, y: 10.8 * TILE, w: 2.2 * TILE, h: 0.7 * TILE },
    ],
    spikes: [
      { x: 16.6 * TILE, y: 10.95 * TILE, w: 1.8 * TILE, h: 0.55 * TILE, orientation: 'up' },
      { x: 33.2 * TILE, y: 7.95 * TILE, w: 1.5 * TILE, h: 0.55 * TILE, orientation: 'up' },
    ],
    movingPlatforms: [
      {
        id: 'mp12-1',
        x: 10.2 * TILE,
        y: 11.2 * TILE,
        w: 2.6 * TILE,
        h: 0.7 * TILE,
        endX: 10.2 * TILE,
        endY: 8.6 * TILE,
        speed: 1.4,
      },
    ],
    saws: [
      {
        id: 'saw12-1',
        x: 23.6 * TILE,
        y: 7.5 * TILE,
        endX: 23.6 * TILE,
        endY: 11.2 * TILE,
        radius: 20,
        speed: 1.65,
      },
      {
        id: 'saw12-2',
        x: 29.8 * TILE,
        y: 6.0 * TILE,
        endX: 29.8 * TILE,
        endY: 9.8 * TILE,
        radius: 20,
        speed: 1.7,
        phase: Math.PI,
      },
    ],
    hooks: [
      { id: 'h12-1', ...pt(9.5, 5.5), radius: 180 },
      { id: 'h12-2', ...pt(19.8, 5.0), radius: 185 },
      { id: 'h12-3', ...pt(24.5, 4.8), radius: 182 },
      { id: 'h12-4', ...pt(30.2, 4.4), radius: 184 },
    ],
    coins: [
      { id: 'c12-1', ...pt(8.5, 10.0) },
      { id: 'c12-2', ...pt(11.4, 7.2) },
      { id: 'c12-3', ...pt(17.0, 5.8) },
      { id: 'c12-4', ...pt(21.9, 9.4) },
      { id: 'c12-5', ...pt(24.5, 7.2) },
      { id: 'c12-6', ...pt(27.5, 6.2) },
      { id: 'c12-7', ...pt(30.2, 6.8) },
      { id: 'c12-8', ...pt(35.5, 7.2) },
    ],
  },
];

export function getLevelById(id: number): LevelDefinition {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}

export function getThemeForChapter(chapter: number): LevelTheme {
  return CHAPTER_THEMES[chapter] ?? CHAPTER_THEMES[1];
}

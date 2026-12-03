import { getThemeForChapter } from './levels';
import {
  InputState,
  LevelDefinition,
  Particle,
  ParticleKind,
  PlayerState,
  RectPlatform,
  SimWorld,
} from './types';

export const PHYSICS = {
  RUN_SPEED: 245,
  AIR_ACCEL: 980,
  GROUND_ACCEL: 2400,
  GRAVITY: 1380,
  MAX_FALL: 820,
  JUMP_VY: -640,
  JUMP_CUT_MULT: 0.48,
  COYOTE_TIME: 0.11,
  JUMP_BUFFER: 0.13,
  HOOK_COOLDOWN: 0.22,
  HOOK_MIN_AIR_FOR_HOLD: 0.06,
  SWING_GRAVITY_SCALE: 0.34,
  SWING_MIN_TANGENTIAL: 320,
  SWING_TARGET_TANGENTIAL: 390,
  SWING_MAX_TANGENTIAL: 560,
  SWING_DRIVE_ACCEL: 540,
  SWING_REEL_TARGET: 118,
  SWING_REEL_SPEED: 145,
  RELEASE_VX_BOOST: 1.12,
  RELEASE_LIFT_VY: -180,
  RELEASE_MIN_UP_VY: -560,
  CRUMBLE_SHAKE_TIME: 0.38,
  CRUMBLE_RESPAWN_TIME: 2.6,
  PARTICLE_POOL_SIZE: 160,
  PLAYER_W: 30,
  PLAYER_H: 34,
};

function createParticlePool(size: number): Particle[] {
  const pool: Particle[] = [];
  for (let i = 0; i < size; i++) {
    pool.push({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      color: '#1E222D',
      alpha: 1,
      life: 0,
      maxLife: 0.4,
      gravity: 0,
      rotation: 0,
      vRot: 0,
      kind: 'dust',
    });
  }
  return pool;
}

export function spawnParticle(
  world: SimWorld,
  opts: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    life: number;
    gravity?: number;
    rotation?: number;
    vRot?: number;
    kind?: ParticleKind;
  }
): void {
  const p = world.particles[world.particleCursor];
  world.particleCursor = (world.particleCursor + 1) % world.particles.length;
  p.active = true;
  p.x = opts.x;
  p.y = opts.y;
  p.vx = opts.vx;
  p.vy = opts.vy;
  p.size = opts.size;
  p.color = opts.color;
  p.alpha = 1;
  p.life = opts.life;
  p.maxLife = opts.life;
  p.gravity = opts.gravity ?? 0;
  p.rotation = opts.rotation ?? 0;
  p.vRot = opts.vRot ?? 0;
  p.kind = opts.kind ?? 'dust';
}

function emitBurst(
  world: SimWorld,
  x: number,
  y: number,
  count: number,
  color: string,
  speedMin: number,
  speedMax: number,
  kind: ParticleKind = 'dust',
  gravity = 380
): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + ((world.particleCursor * 17) % 10) * 0.04;
    const speed = speedMin + (((i * 37 + world.particleCursor * 13) % 100) / 100) * (speedMax - speedMin);
    spawnParticle(world, {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (kind === 'confetti' ? 140 : 40),
      size: kind === 'confetti' ? 6 + (i % 4) : 3.5 + (i % 4),
      color,
      life: kind === 'confetti' ? 0.75 + (i % 5) * 0.1 : 0.25 + (i % 4) * 0.07,
      gravity,
      rotation: angle,
      vRot: (i % 2 === 0 ? 1 : -1) * (4 + (i % 5)),
      kind,
    });
  }
}

export function createWorld(level: LevelDefinition): SimWorld {
  const theme = getThemeForChapter(level.chapter);
  const player: PlayerState = {
    x: level.spawn.x,
    y: level.spawn.y,
    vx: level.spawn.dir * PHYSICS.RUN_SPEED,
    vy: 0,
    w: PHYSICS.PLAYER_W,
    h: PHYSICS.PLAYER_H,
    dir: level.spawn.dir,
    grounded: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    airTime: 0,
    hookId: null,
    ropeLength: 0,
    ropeAngle: 0,
    angularVel: 0,
    lastHookId: null,
    hookCooldown: 0,
    nearestHookId: null,
    scaleX: 1,
    scaleY: 1,
    walkDistance: 0,
    blinkTimer: 2.2,
    hitFlash: 0,
    alive: true,
    deadTimer: 0,
    trail: [],
  };

  return {
    level,
    theme,
    player,
    crumbleBlocks: level.crumbleBlocks.map((b) => ({
      ...b,
      state: 'solid',
      timer: 0,
    })),
    movingPlatforms: level.movingPlatforms.map((mp) => ({
      ...mp,
      currX: mp.x,
      currY: mp.y,
      prevX: mp.x,
      prevY: mp.y,
      elapsed: mp.phase ?? 0,
    })),
    saws: level.saws.map((s) => ({
      ...s,
      currX: s.x,
      currY: s.y,
      angle: 0,
      elapsed: s.phase ?? 0,
    })),
    bouncePads: level.bouncePads.map((bp) => ({ ...bp, compress: 0 })),
    hooks: level.hooks.map((h) => ({ ...h, pulse: 0 })),
    coins: level.coins.map((c, i) => ({
      id: c.id,
      x: c.x,
      y: c.y,
      collected: false,
      bobPhase: i * 0.9,
      collectAnim: 0,
    })),
    particles: createParticlePool(PHYSICS.PARTICLE_POOL_SIZE),
    particleCursor: 0,
    elapsedTime: 0,
    simTime: 0,
    hitstopTimer: 0,
    trauma: 0,
    victoryTimer: 0,
    defeatTimer: 0,
    status: 'active',
    coinsCollected: 0,
    totalCoins: level.coins.length,
    comboCount: 0,
    comboTimer: 0,
    camX: level.spawn.x,
    camY: level.spawn.y - 60,
    events: [],
  };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function findNearestEligibleHook(world: SimWorld): string | null {
  const p = world.player;
  const px = p.x + p.w * 0.5;
  const py = p.y + p.h * 0.5;
  let bestId: string | null = null;
  let bestScore = Infinity;

  for (const hook of world.hooks) {
    if (hook.id === p.lastHookId && p.hookCooldown > 0) continue;
    const dx = hook.x - px;
    const dy = hook.y - py;
    const dist = Math.hypot(dx, dy);
    if (dist <= hook.radius) {
      // Prefer hooks ahead of and above the runner so vertical climbs naturally grab the next upper ring
      const aheadBias = dx * p.dir >= -30 ? 0.85 : 1.05;
      const aboveBias = dy <= -15 ? 0.72 : 1.35;
      const score = dist * aheadBias * aboveBias;
      if (score < bestScore) {
        bestScore = score;
        bestId = hook.id;
      }
    }
  }
  return bestId;
}

function attachToHook(world: SimWorld, hookId: string): boolean {
  const hook = world.hooks.find((h) => h.id === hookId);
  if (!hook) return false;

  const p = world.player;
  const px = p.x + p.w * 0.5;
  const py = p.y + p.h * 0.5;
  const dx = px - hook.x;
  const dy = py - hook.y;
  const dist = Math.hypot(dx, dy);
  const clampedLen = Math.max(54, Math.min(dist, hook.radius * 0.94));
  const angle = Math.atan2(dy, dx);

  // Tangent unit vector for increasing angle: (-sin(a), cos(a))
  const tx = -Math.sin(angle);
  const ty = Math.cos(angle);
  let vTan = p.vx * tx + p.vy * ty;

  // When latching from below or level with the hook, always swing forward in the runner's travel direction
  // (moving right -> counter-clockwise under-and-up-right; moving left -> clockwise under-and-up-left)
  const forwardSign = dy >= -24 ? -p.dir : p.dir;
  const speedMag = Math.max(PHYSICS.SWING_MIN_TANGENTIAL, Math.min(PHYSICS.SWING_TARGET_TANGENTIAL, Math.hypot(p.vx, p.vy) * 0.72));
  if (dy >= -24) {
    vTan = forwardSign * speedMag;
  } else if (Math.abs(vTan) < PHYSICS.SWING_MIN_TANGENTIAL) {
    vTan = (Math.abs(vTan) > 25 ? Math.sign(vTan) : forwardSign) * PHYSICS.SWING_MIN_TANGENTIAL;
  }

  p.hookId = hook.id;
  p.ropeLength = clampedLen;
  p.ropeAngle = angle;
  p.angularVel = vTan / clampedLen;
  p.grounded = false;
  p.coyoteTimer = 0;
  p.jumpBufferTimer = 0;
  p.scaleX = 0.86;
  p.scaleY = 1.16;
  hook.pulse = 1;

  world.events.push({ type: 'hook' });
  spawnParticle(world, {
    x: hook.x,
    y: hook.y,
    vx: 0,
    vy: 0,
    size: 16,
    color: world.theme.accent,
    life: 0.24,
    kind: 'ring',
  });
  emitBurst(world, hook.x, hook.y, 6, world.theme.accent, 60, 145, 'spark', 0);
  return true;
}

function releaseHook(world: SimWorld): void {
  const p = world.player;
  if (!p.hookId) return;

  p.lastHookId = p.hookId;
  p.hookCooldown = PHYSICS.HOOK_COOLDOWN;
  p.hookId = null;

  // Crisp tangential launch assist so releasing on an upward arc vaults cleanly to higher ledges
  p.vx *= PHYSICS.RELEASE_VX_BOOST;
  if (Math.abs(p.vx) < PHYSICS.RUN_SPEED * 0.82) {
    p.vx = p.dir * PHYSICS.RUN_SPEED * 0.96;
  }
  if (p.vy < 60) {
    p.vy = Math.max(-640, Math.min(p.vy + PHYSICS.RELEASE_LIFT_VY, PHYSICS.RELEASE_MIN_UP_VY));
  } else if (p.vy < 140) {
    p.vy = p.vy - 90;
  }
  p.scaleX = 0.88;
  p.scaleY = 1.14;
  world.events.push({ type: 'release' });
}

function triggerDeath(world: SimWorld): void {
  const p = world.player;
  if (!p.alive || world.status !== 'active') return;
  p.alive = false;
  p.hookId = null;
  p.hitFlash = 1;
  world.hitstopTimer = 0.065;
  world.trauma = 0.85;
  world.status = 'defeat_beat';
  world.defeatTimer = 0.52;
  world.events.push({ type: 'death' });

  const cx = p.x + p.w * 0.5;
  const cy = p.y + p.h * 0.5;
  emitBurst(world, cx, cy, 18, '#FF8A1E', 90, 320, 'shatter', 620);
  emitBurst(world, cx, cy, 8, '#1E222D', 70, 240, 'shatter', 580);
}

function triggerVictory(world: SimWorld): void {
  if (world.status !== 'active') return;
  world.status = 'victory_beat';
  world.victoryTimer = 0.68;
  world.hitstopTimer = 0.05;
  world.trauma = 0.35;
  world.events.push({ type: 'victory' });

  const cx = world.player.x + world.player.w * 0.5;
  const cy = world.player.y + world.player.h * 0.5;
  const palette = ['#F7C948', '#FF8A1E', '#1FA88A', '#3B7DDD', '#E04848'];
  for (let i = 0; i < 28; i++) {
    const color = palette[i % palette.length];
    emitBurst(world, cx, cy, 1, color, 110, 340, 'confetti', 420);
  }
}

function collectSolidRects(world: SimWorld): { rect: RectPlatform; crumbleId?: string; movingDx?: number; movingDy?: number }[] {
  const list: { rect: RectPlatform; crumbleId?: string; movingDx?: number; movingDy?: number }[] = [];
  for (const plat of world.level.platforms) {
    list.push({ rect: plat });
  }
  for (const cb of world.crumbleBlocks) {
    if (cb.state !== 'broken') {
      list.push({
        rect: { x: cb.x, y: cb.y, w: cb.w, h: cb.h },
        crumbleId: cb.id,
      });
    }
  }
  for (const mp of world.movingPlatforms) {
    list.push({
      rect: { x: mp.currX, y: mp.currY, w: mp.w, h: mp.h },
      movingDx: mp.currX - mp.prevX,
      movingDy: mp.currY - mp.prevY,
    });
  }
  return list;
}

function updateParticles(world: SimWorld, dt: number): void {
  for (const p of world.particles) {
    if (!p.active) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
      continue;
    }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rotation += p.vRot * dt;
    p.alpha = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'ring') {
      p.size += 120 * dt;
    }
  }
}

function updateDynamicProps(world: SimWorld, dt: number): void {
  // Moving platforms
  for (const mp of world.movingPlatforms) {
    mp.prevX = mp.currX;
    mp.prevY = mp.currY;
    mp.elapsed += dt * mp.speed;
    const t = 0.5 - 0.5 * Math.cos(mp.elapsed);
    mp.currX = mp.x + (mp.endX - mp.x) * t;
    mp.currY = mp.y + (mp.endY - mp.y) * t;
  }

  // Patrol saws
  for (const saw of world.saws) {
    saw.elapsed += dt * saw.speed;
    saw.angle += dt * 7.5;
    const t = 0.5 - 0.5 * Math.cos(saw.elapsed);
    saw.currX = saw.x + (saw.endX - saw.x) * t;
    saw.currY = saw.y + (saw.endY - saw.y) * t;
  }

  // Crumble blocks
  for (const cb of world.crumbleBlocks) {
    if (cb.state === 'shaking') {
      cb.timer -= dt;
      if (cb.timer <= 0) {
        cb.state = 'broken';
        cb.timer = PHYSICS.CRUMBLE_RESPAWN_TIME;
        world.events.push({ type: 'crumble' });
        emitBurst(
          world,
          cb.x + cb.w * 0.5,
          cb.y + cb.h * 0.5,
          10,
          '#C97A4A',
          60,
          200,
          'shatter',
          560
        );
      }
    } else if (cb.state === 'broken') {
      cb.timer -= dt;
      if (cb.timer <= 0) {
        cb.state = 'solid';
        cb.timer = 0;
      }
    }
  }

  // Bounce pad recovery
  for (const bp of world.bouncePads) {
    if (bp.compress && bp.compress > 0) {
      bp.compress = Math.max(0, bp.compress - dt * 5.5);
    }
  }

  // Hook pulse recovery
  for (const h of world.hooks) {
    if (h.pulse && h.pulse > 0) {
      h.pulse = Math.max(0, h.pulse - dt * 4.0);
    }
  }

  // Coin bob animation
  for (const c of world.coins) {
    c.bobPhase += dt * 3.4;
    if (c.collected && c.collectAnim < 1) {
      c.collectAnim = Math.min(1, c.collectAnim + dt * 5);
    }
  }
}

function stepPlayerNormal(world: SimWorld, dt: number, input: InputState): void {
  const p = world.player;
  const wasGrounded = p.grounded;
  const prevBottom = p.y + p.h;

  // Check jump execution (with coyote time + jump buffer)
  if (p.jumpBufferTimer > 0 && (p.grounded || p.coyoteTimer > 0)) {
    p.vy = PHYSICS.JUMP_VY;
    p.grounded = false;
    p.coyoteTimer = 0;
    p.jumpBufferTimer = 0;
    p.airTime = 0;
    p.scaleX = 0.82;
    p.scaleY = 1.22;
    world.events.push({ type: 'jump' });
    emitBurst(world, p.x + p.w * 0.5, p.y + p.h, 5, '#D4C8B4', 40, 110, 'dust', 160);
  }

  // Variable jump height cut when released while ascending
  if (input.justReleased && p.vy < -160) {
    p.vy *= PHYSICS.JUMP_CUT_MULT;
  }

  // Auto-run target velocity
  const targetVx = p.dir * PHYSICS.RUN_SPEED;
  const accel = p.grounded ? PHYSICS.GROUND_ACCEL : PHYSICS.AIR_ACCEL;
  if (p.vx < targetVx) {
    p.vx = Math.min(targetVx, p.vx + accel * dt);
  } else if (p.vx > targetVx) {
    p.vx = Math.max(targetVx, p.vx - accel * dt);
  }

  // Gravity
  p.vy = Math.min(PHYSICS.MAX_FALL, p.vy + PHYSICS.GRAVITY * dt);

  const solids = collectSolidRects(world);

  // Horizontal move + collision (wall bounce turnaround!)
  p.x += p.vx * dt;
  for (const item of solids) {
    const r = item.rect;
    if (r.oneWay) continue;
    if (rectsOverlap(p.x, p.y, p.w, p.h, r.x, r.y, r.w, r.h)) {
      if (p.vx > 0) {
        p.x = r.x - p.w;
        p.dir = -1;
        p.vx = -PHYSICS.RUN_SPEED * 0.92;
        p.scaleX = 0.82;
        p.scaleY = 1.15;
        world.events.push({ type: 'turn' });
        emitBurst(world, p.x + p.w, p.y + p.h * 0.5, 4, '#CFC4B0', 30, 95, 'dust', 120);
      } else if (p.vx < 0) {
        p.x = r.x + r.w;
        p.dir = 1;
        p.vx = PHYSICS.RUN_SPEED * 0.92;
        p.scaleX = 0.82;
        p.scaleY = 1.15;
        world.events.push({ type: 'turn' });
        emitBurst(world, p.x, p.y + p.h * 0.5, 4, '#CFC4B0', 30, 95, 'dust', 120);
      }
    }
  }

  // Vertical move + collision
  p.y += p.vy * dt;
  p.grounded = false;
  let carriedDx = 0;

  for (const item of solids) {
    const r = item.rect;
    if (r.oneWay) {
      // Only collide from above while falling
      if (p.vy >= 0 && prevBottom <= r.y + 8 && rectsOverlap(p.x, p.y, p.w, p.h, r.x, r.y, r.w, r.h)) {
        p.y = r.y - p.h;
        if (!wasGrounded && p.vy > 140) {
          p.scaleX = 1.22;
          p.scaleY = 0.78;
          world.events.push({ type: 'land' });
          emitBurst(world, p.x + p.w * 0.5, p.y + p.h, 5, '#CFC4B0', 40, 105, 'dust', 160);
        }
        p.vy = 0;
        p.grounded = true;
      }
      continue;
    }

    if (rectsOverlap(p.x, p.y, p.w, p.h, r.x, r.y, r.w, r.h)) {
      if (p.vy >= 0) {
        p.y = r.y - p.h;
        if (!wasGrounded && p.vy > 140) {
          p.scaleX = 1.24;
          p.scaleY = 0.78;
          world.events.push({ type: 'land' });
          emitBurst(world, p.x + p.w * 0.5, p.y + p.h, 5, '#CFC4B0', 40, 105, 'dust', 160);
        }
        p.vy = 0;
        p.grounded = true;
        if (item.movingDx) {
          carriedDx = item.movingDx;
        }
        if (item.crumbleId) {
          const cb = world.crumbleBlocks.find((b) => b.id === item.crumbleId);
          if (cb && cb.state === 'solid') {
            cb.state = 'shaking';
            cb.timer = PHYSICS.CRUMBLE_SHAKE_TIME;
          }
        }
      } else if (p.vy < 0) {
        p.y = r.y + r.h;
        p.vy = 0;
      }
    }
  }

  if (carriedDx !== 0) {
    p.x += carriedDx;
  }

  if (p.grounded) {
    p.coyoteTimer = PHYSICS.COYOTE_TIME;
    p.airTime = 0;
    p.walkDistance += Math.abs(p.vx) * dt;
  } else {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    p.airTime += dt;
  }
}

function stepPlayerSwinging(world: SimWorld, dt: number, input: InputState): void {
  const p = world.player;
  const hook = world.hooks.find((h) => h.id === p.hookId);
  if (!hook || !input.held) {
    releaseHook(world);
    return;
  }

  // Smoothly reel in to a nimble orbit radius so the runner clears floors & tight shafts effortlessly
  if (p.ropeLength > PHYSICS.SWING_REEL_TARGET) {
    p.ropeLength = Math.max(PHYSICS.SWING_REEL_TARGET, p.ropeLength - PHYSICS.SWING_REEL_SPEED * dt);
  }

  // Energized Roper pendulum physics: weighted feel without stalling halfway up the arc
  const gravityAlpha =
    (PHYSICS.GRAVITY * PHYSICS.SWING_GRAVITY_SCALE * Math.cos(p.ropeAngle)) / p.ropeLength;
  const currTan = p.angularVel * p.ropeLength;
  const swingSign = currTan >= 0 ? 1 : -1;
  const driveAlpha =
    Math.abs(currTan) < PHYSICS.SWING_TARGET_TANGENTIAL
      ? (swingSign * PHYSICS.SWING_DRIVE_ACCEL) / p.ropeLength
      : 0;

  p.angularVel += (gravityAlpha + driveAlpha) * dt;
  p.angularVel *= Math.pow(0.992, dt * 60);

  const minAngVel = (PHYSICS.SWING_MIN_TANGENTIAL * 0.75) / p.ropeLength;
  if (Math.abs(p.angularVel) < minAngVel) {
    p.angularVel = swingSign * minAngVel;
  }

  const maxAngVel = PHYSICS.SWING_MAX_TANGENTIAL / p.ropeLength;
  p.angularVel = Math.max(-maxAngVel, Math.min(maxAngVel, p.angularVel));

  const nextAngle = p.ropeAngle + p.angularVel * dt;
  const nextCx = hook.x + Math.cos(nextAngle) * p.ropeLength;
  const nextCy = hook.y + Math.sin(nextAngle) * p.ropeLength;
  const nextX = nextCx - p.w * 0.5;
  const nextY = nextCy - p.h * 0.5;

  // Check collision against solid blocks while swinging (one-way ledges pass through freely)
  const solids = collectSolidRects(world);
  let blocked = false;
  for (const item of solids) {
    if (item.rect.oneWay) continue;
    if (rectsOverlap(nextX, nextY, p.w, p.h, item.rect.x, item.rect.y, item.rect.w, item.rect.h)) {
      blocked = true;
      break;
    }
  }

  if (blocked) {
    // Pull rope slightly shorter if scraping floor/wall, and reverse cleanly
    p.ropeLength = Math.max(58, p.ropeLength - 10);
    p.angularVel = -p.angularVel * 0.75;
    world.events.push({ type: 'turn' });
    emitBurst(world, p.x + p.w * 0.5, p.y + p.h * 0.5, 4, '#CFC4B0', 40, 100, 'dust', 140);
  } else {
    p.ropeAngle = nextAngle;
    p.x = nextX;
    p.y = nextY;
  }

  // Update instantaneous tangential velocity
  const vTan = p.angularVel * p.ropeLength;
  p.vx = -Math.sin(p.ropeAngle) * vTan;
  p.vy = Math.cos(p.ropeAngle) * vTan;
  if (Math.abs(p.vx) > 38) {
    p.dir = p.vx > 0 ? 1 : -1;
  }
  p.airTime += dt;
}

function checkInteractions(world: SimWorld): void {
  const p = world.player;
  if (!p.alive) return;

  const pcx = p.x + p.w * 0.5;
  const pcy = p.y + p.h * 0.5;

  // 1. Bounce pads
  for (const bp of world.bouncePads) {
    if (rectsOverlap(p.x, p.y, p.w, p.h, bp.x, bp.y - 4, bp.w, bp.h + 6)) {
      if (p.vy >= -120) {
        if (p.hookId) releaseHook(world);
        p.vy = bp.power ?? -820;
        p.grounded = false;
        p.coyoteTimer = 0;
        p.scaleX = 0.76;
        p.scaleY = 1.32;
        bp.compress = 1;
        world.events.push({ type: 'bounce' });
        world.trauma = Math.max(world.trauma, 0.22);
        emitBurst(world, bp.x + bp.w * 0.5, bp.y, 8, '#1FA88A', 70, 210, 'spark', 280);
      }
    }
  }

  // 2. Coins
  for (const coin of world.coins) {
    if (coin.collected) continue;
    const dist = Math.hypot(pcx - coin.x, pcy - coin.y);
    if (dist < 31) {
      coin.collected = true;
      world.coinsCollected += 1;
      world.comboCount = world.comboTimer > 0 ? world.comboCount + 1 : 1;
      world.comboTimer = 2.2;
      world.events.push({ type: 'coin', combo: world.comboCount });
      spawnParticle(world, {
        x: coin.x,
        y: coin.y,
        vx: 0,
        vy: 0,
        size: 10,
        color: '#F7C948',
        life: 0.28,
        kind: 'ring',
      });
      emitBurst(world, coin.x, coin.y, 10, '#F7C948', 70, 200, 'coin', 220);

      if (world.coinsCollected >= world.totalCoins) {
        triggerVictory(world);
        return;
      }
    }
  }

  // 3. Spikes (forgiving inset hitbox by 5px so near-misses feel fair!)
  for (const sp of world.level.spikes) {
    const inset = 5;
    if (
      rectsOverlap(
        p.x + inset,
        p.y + inset,
        p.w - inset * 2,
        p.h - inset * 2,
        sp.x + 3,
        sp.y + 4,
        sp.w - 6,
        sp.h - 4
      )
    ) {
      triggerDeath(world);
      return;
    }
  }

  // 4. Patrol saws
  for (const saw of world.saws) {
    const dist = Math.hypot(pcx - saw.currX, pcy - saw.currY);
    if (dist < saw.radius + 11) {
      triggerDeath(world);
      return;
    }
  }

  // 5. Pit death boundary
  if (p.y > world.level.deathY) {
    triggerDeath(world);
  }
}

export function stepSimulation(
  world: SimWorld,
  rawDt: number,
  input: InputState,
  options?: { demoMode?: boolean }
): void {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  world.events.length = 0;

  // Real-time visual timers always tick (hitstop, trauma, particles)
  world.trauma = Math.max(0, world.trauma - dt * 2.2);
  updateParticles(world, dt);

  if (world.hitstopTimer > 0) {
    world.hitstopTimer = Math.max(0, world.hitstopTimer - dt);
    return;
  }

  if (world.status === 'victory_beat') {
    world.victoryTimer -= dt;
    // Slow-motion victory glide
    const slowDt = dt * 0.28;
    updateDynamicProps(world, slowDt);
    world.player.x += world.player.vx * slowDt;
    world.player.y += world.player.vy * slowDt;
    if (world.victoryTimer <= 0) {
      world.status = 'victory_done';
    }
    return;
  }

  if (world.status === 'defeat_beat') {
    world.defeatTimer -= dt;
    updateDynamicProps(world, dt * 0.4);
    if (world.defeatTimer <= 0) {
      world.status = 'defeat_done';
    }
    return;
  }

  if (world.status !== 'active') {
    return;
  }

  world.simTime += dt;
  if (!options?.demoMode) {
    world.elapsedTime += dt;
  }

  if (world.comboTimer > 0) {
    world.comboTimer = Math.max(0, world.comboTimer - dt);
  }

  updateDynamicProps(world, dt);

  const p = world.player;
  if (p.hookCooldown > 0) {
    p.hookCooldown = Math.max(0, p.hookCooldown - dt);
  }
  if (p.hitFlash > 0) {
    p.hitFlash = Math.max(0, p.hitFlash - dt * 7);
  }

  // Blinking cycle
  p.blinkTimer -= dt;
  if (p.blinkTimer <= -0.11) {
    p.blinkTimer = 2.4 + ((Math.floor(world.simTime * 13) % 10) / 10) * 1.8;
  }

  // Squash & stretch recovery
  const damp = 1 - Math.exp(-15 * dt);
  p.scaleX += (1 - p.scaleX) * damp;
  p.scaleY += (1 - p.scaleY) * damp;

  // Buffer jump on justPressed
  if (input.justPressed) {
    p.jumpBufferTimer = PHYSICS.JUMP_BUFFER;
  } else if (p.jumpBufferTimer > 0) {
    p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
  }

  // Find nearest eligible hook for targeting ring + latch check
  p.nearestHookId = p.hookId ?? findNearestEligibleHook(world);

  // Grapple latch logic:
  // 1) Pressing mid-air when in range of a hook immediately latches!
  // 2) Holding after jumping into air (airTime >= 0.06s) when entering a hook's range latches!
  if (!p.hookId && p.nearestHookId) {
    const canLatchMidAirPress = input.justPressed && !p.grounded && p.coyoteTimer <= 0;
    const canLatchWhileHeldAir = input.held && !p.grounded && p.airTime >= PHYSICS.HOOK_MIN_AIR_FOR_HOLD;
    if (canLatchMidAirPress || canLatchWhileHeldAir) {
      attachToHook(world, p.nearestHookId);
    }
  }

  if (p.hookId) {
    stepPlayerSwinging(world, dt, input);
  } else {
    stepPlayerNormal(world, dt, input);
  }

  // Motion trail while airborne or swinging
  if (!p.grounded || p.hookId) {
    p.trail.push({ x: p.x + p.w * 0.5, y: p.y + p.h * 0.5, alpha: 0.45 });
    if (p.trail.length > 9) {
      p.trail.shift();
    }
  }
  for (let i = p.trail.length - 1; i >= 0; i--) {
    p.trail[i].alpha -= dt * 2.6;
    if (p.trail[i].alpha <= 0) {
      p.trail.splice(i, 1);
    }
  }

  if (!options?.demoMode) {
    checkInteractions(world);
  } else {
    // In title-screen live demo mode, keep the character looping cleanly without dying
    if (p.y > world.level.deathY - 40) {
      p.x = world.level.spawn.x;
      p.y = world.level.spawn.y;
      p.vx = PHYSICS.RUN_SPEED;
      p.vy = 0;
      p.dir = 1;
      p.hookId = null;
    }
  }

  // Smooth camera tracking with slight look-ahead
  const targetCamX = p.x + p.w * 0.5 + p.dir * 55;
  const targetCamY = p.y + p.h * 0.5 - 35;
  const camDamp = 1 - Math.exp(-6.5 * dt);
  world.camX += (targetCamX - world.camX) * camDamp;
  world.camY += (targetCamY - world.camY) * camDamp;
}

/**
 * Automated demo controller for the live Title Screen showcase:
 * Jumps over the opening step and gracefully swings across the Level 1 grapple hook.
 */
export function computeDemoInput(world: SimWorld): InputState {
  const p = world.player;
  const px = p.x + p.w * 0.5;
  const hook = world.hooks[0];

  if (p.hookId && hook) {
    // Release when swinging past the bottom-right or bottom-left upward arc
    const goingRight = p.vx > 0 && px > hook.x + 52;
    const goingLeft = p.vx < 0 && px < hook.x - 52;
    if (goingRight || goingLeft) {
      return { held: false, justPressed: false, justReleased: true };
    }
    return { held: true, justPressed: false, justReleased: false };
  }

  // Jump right before the step wall or chasm edge
  const nearRightEdge = p.dir === 1 && px > 275 && px < 325 && p.grounded;
  const nearLeftReturn = p.dir === -1 && px < 685 && px > 635 && p.grounded;
  if (nearRightEdge || nearLeftReturn) {
    return { held: true, justPressed: true, justReleased: false };
  }

  // Hold while airborne near the hook to latch onto it
  if (!p.grounded && p.nearestHookId) {
    return { held: true, justPressed: false, justReleased: false };
  }

  return { held: false, justPressed: false, justReleased: false };
}

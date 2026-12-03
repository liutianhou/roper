import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, getLevelById } from './levels';
import { createWorld, stepSimulation, PHYSICS, computeDemoInput } from './physics';
import { InputState } from './types';

const NO_INPUT: InputState = { held: false, justPressed: false, justReleased: false };

function stepFrames(
  world: ReturnType<typeof createWorld>,
  frames: number,
  inputOrFn: InputState | ((frame: number) => InputState) = NO_INPUT,
  dt = 1 / 60,
  demoMode = false
) {
  for (let i = 0; i < frames; i++) {
    const input = typeof inputOrFn === 'function' ? inputOrFn(i) : inputOrFn;
    stepSimulation(world, dt, input, { demoMode });
  }
}

test('Level 1 survives 5 seconds with zero player input and bounces safely between walls', () => {
  const world = createWorld(getLevelById(1));
  const initialDir = world.player.dir;
  let turnedAtLeastOnce = false;

  for (let i = 0; i < 300; i++) {
    stepSimulation(world, 1 / 60, NO_INPUT);
    if (world.player.dir !== initialDir) {
      turnedAtLeastOnce = true;
    }
  }

  assert.equal(world.player.alive, true, 'Player should remain alive on Level 1 with zero input');
  assert.equal(world.status, 'active');
  assert.equal(turnedAtLeastOnce, true, 'Runner should automatically reverse direction at walls');
});

test('Jump executes from ground and variable jump cut shortens ascent on early release', () => {
  const fullJumpWorld = createWorld(getLevelById(1));
  const shortJumpWorld = createWorld(getLevelById(1));

  // Let both settle onto the floor
  stepFrames(fullJumpWorld, 20, NO_INPUT);
  stepFrames(shortJumpWorld, 20, NO_INPUT);
  assert.equal(fullJumpWorld.player.grounded, true);

  let fullMinY = fullJumpWorld.player.y;
  let shortMinY = shortJumpWorld.player.y;

  // Hold jump for 25 frames vs release after 4 frames
  for (let i = 0; i < 35; i++) {
    stepSimulation(fullJumpWorld, 1 / 60, {
      held: i < 25,
      justPressed: i === 0,
      justReleased: i === 25,
    });
    stepSimulation(shortJumpWorld, 1 / 60, {
      held: i < 4,
      justPressed: i === 0,
      justReleased: i === 4,
    });
    fullMinY = Math.min(fullMinY, fullJumpWorld.player.y);
    shortMinY = Math.min(shortMinY, shortJumpWorld.player.y);
  }

  assert.ok(
    fullMinY < shortMinY - 25,
    `Full jump apex (${fullMinY}) should be significantly higher than short hop (${shortMinY})`
  );
});

test('Grapple hook attaches in air, constrains pendulum distance, and releases with momentum', () => {
  const world = createWorld(getLevelById(1));
  const hook = world.hooks[0];

  // Position player airborne near the grapple hook moving right
  world.player.x = hook.x - 95;
  world.player.y = hook.y + 70;
  world.player.vx = PHYSICS.RUN_SPEED;
  world.player.vy = -80;
  world.player.grounded = false;
  world.player.coyoteTimer = 0;
  world.player.airTime = 0.2;

  // Press and hold to attach
  stepSimulation(world, 1 / 60, { held: true, justPressed: true, justReleased: false });
  assert.equal(world.player.hookId, hook.id, 'Player should latch onto the in-range grapple hook');

  const initialLen = world.player.ropeLength;
  stepFrames(world, 22, { held: true, justPressed: false, justReleased: false });

  assert.equal(world.player.hookId, hook.id, 'Player should stay hooked while input is held');
  const cx = world.player.x + world.player.w * 0.5;
  const cy = world.player.y + world.player.h * 0.5;
  const actualDist = Math.hypot(cx - hook.x, cy - hook.y);
  assert.ok(
    Math.abs(actualDist - world.player.ropeLength) < 2.5,
    `Swinging distance (${actualDist}) should stay locked to ropeLength (${world.player.ropeLength})`
  );
  assert.ok(world.player.ropeLength <= initialLen + 0.01);

  // Release hook
  stepSimulation(world, 1 / 60, { held: false, justPressed: false, justReleased: true });
  assert.equal(world.player.hookId, null, 'Releasing input should detach from hook');
  assert.equal(world.player.lastHookId, hook.id);
  assert.ok(world.player.hookCooldown > 0, 'Cooldown should prevent instant re-latch to same hook');
});

test('Collecting all coins triggers victory state transition', () => {
  const world = createWorld(getLevelById(1));
  assert.ok(world.totalCoins >= 3);

  // Move player through every coin
  for (const coin of world.coins) {
    world.player.x = coin.x - world.player.w * 0.5;
    world.player.y = coin.y - world.player.h * 0.5;
    stepSimulation(world, 1 / 60, NO_INPUT);
  }

  assert.equal(world.coinsCollected, world.totalCoins);
  assert.equal(world.status, 'victory_beat', 'Collecting final coin should trigger victory beat');

  // Step through hitstop + victory beat
  stepFrames(world, 70, NO_INPUT);
  assert.equal(world.status, 'victory_done', 'Victory beat should transition cleanly to victory_done');
});

test('Touching spikes or falling below deathY triggers defeat state transition', () => {
  const spikeWorld = createWorld(getLevelById(6));
  const spike = spikeWorld.level.spikes[0];
  // Place player standing cleanly on the platform surface at the spike's base
  spikeWorld.player.x = spike.x + 8;
  spikeWorld.player.y = spike.y + spike.h - spikeWorld.player.h;
  stepSimulation(spikeWorld, 1 / 60, NO_INPUT);

  assert.equal(spikeWorld.player.alive, false);
  assert.equal(spikeWorld.status, 'defeat_beat');
  stepFrames(spikeWorld, 55, NO_INPUT);
  assert.equal(spikeWorld.status, 'defeat_done');

  const pitWorld = createWorld(getLevelById(1));
  pitWorld.player.y = pitWorld.level.deathY + 20;
  stepSimulation(pitWorld, 1 / 60, NO_INPUT);
  assert.equal(pitWorld.player.alive, false);
  assert.equal(pitWorld.status, 'defeat_beat');
});

test('Bounce pad launches runner upward and crumble tile breaks then reforms', () => {
  const springWorld = createWorld(getLevelById(4));
  const pad = springWorld.bouncePads[0];
  springWorld.player.x = pad.x + 10;
  springWorld.player.y = pad.y - springWorld.player.h;
  springWorld.player.vy = 100;
  stepSimulation(springWorld, 1 / 60, NO_INPUT);
  assert.ok(springWorld.player.vy < -700, 'Bounce pad should launch player strongly upward');

  const crumbleWorld = createWorld(getLevelById(5));
  const cb = crumbleWorld.crumbleBlocks[0];
  crumbleWorld.player.x = cb.x + 12;
  crumbleWorld.player.y = cb.y - crumbleWorld.player.h - 1;
  crumbleWorld.player.vy = 180;
  stepSimulation(crumbleWorld, 1 / 60, NO_INPUT);
  assert.equal(cb.state, 'shaking', 'Landing on crumble block should initiate shaking');

  // Move player back to safe starting runway so they don't fall into pit while tile respawns
  crumbleWorld.player.x = crumbleWorld.level.spawn.x;
  crumbleWorld.player.y = crumbleWorld.level.spawn.y;
  crumbleWorld.player.vy = 0;

  // Step past shake duration (0.38s -> 30 frames)
  stepFrames(crumbleWorld, 30, NO_INPUT);
  assert.equal(cb.state, 'broken', 'Crumble block should shatter after shake timer');

  // Step past respawn duration (2.6s -> 170 frames)
  stepFrames(crumbleWorld, 170, NO_INPUT);
  assert.equal(cb.state, 'solid', 'Crumble block should reform after respawn timer');
});

test('Title screen demo AI runs and swings continuously without crashing', () => {
  const world = createWorld(getLevelById(1));
  let hookedOnce = false;
  for (let i = 0; i < 360; i++) {
    const demoInput = computeDemoInput(world);
    stepSimulation(world, 1 / 60, demoInput, { demoMode: true });
    if (world.player.hookId) hookedOnce = true;
  }
  assert.equal(world.player.alive, true);
  assert.equal(hookedOnce, true, 'Title screen demo should demonstrate rope swinging');
});

test('All 12 levels have valid unique IDs, hooks, coins, and safe non-overlapping spawns', () => {
  assert.equal(LEVELS.length, 12);
  const seenIds = new Set<number>();

  for (const level of LEVELS) {
    assert.ok(!seenIds.has(level.id), `Duplicate level ID ${level.id}`);
    seenIds.add(level.id);
    assert.ok(level.coins.length >= 3, `Level ${level.id} must have at least 3 coins`);
    assert.ok(level.hooks.length >= 1, `Level ${level.id} must have at least 1 grapple hook`);
    assert.ok(level.platforms.length >= 2, `Level ${level.id} must have platforms`);

    // Verify spawn does not overlap a solid block or die immediately in first 0.5s
    const world = createWorld(level);
    stepFrames(world, 30, NO_INPUT);
    assert.equal(world.player.alive, true, `Level ${level.id} player died within 0.5s of spawn`);
  }
});

test('Level 1 elevated shelf and coin c1-3 are directly reachable by jumping from the right plateau', () => {
  const world = createWorld(getLevelById(1));
  const shelf = world.level.platforms.find((p) => p.oneWay)!;
  const coin3 = world.coins.find((c) => c.id === 'c1-3')!;

  // Place player running right on the right plateau just before the elevated shelf
  world.player.x = shelf.x - 36;
  world.player.y = 10 * 48 - world.player.h;
  world.player.dir = 1;
  world.player.vx = PHYSICS.RUN_SPEED;
  world.player.vy = 0;
  world.player.grounded = true;

  let landedOnShelf = false;
  for (let i = 0; i < 90; i++) {
    stepSimulation(world, 1 / 60, {
      held: i < 24,
      justPressed: i === 0,
      justReleased: i === 24,
    });
    if (world.player.grounded && Math.abs(world.player.y + world.player.h - shelf.y) < 1) {
      landedOnShelf = true;
    }
  }

  assert.equal(landedOnShelf, true, 'Player must be able to jump onto Level 1 elevated one-way shelf');
  assert.equal(coin3.collected, true, 'Player must be able to collect coin c1-3 on Level 1');
});

test('Level 1 full playthrough from spawn collects all 3 coins and triggers victory', () => {
  const world = createWorld(getLevelById(1));
  const shelf = world.level.platforms.find((p) => p.oneWay)!;
  const hook = world.hooks[0];

  for (let i = 0; i < 600 && world.status === 'active'; i++) {
    const p = world.player;
    const px = p.x + p.w * 0.5;
    let input: InputState = NO_INPUT;

    if (p.hookId) {
      // Release once swung past hook moving right
      if (p.vx > 0 && px > hook.x + 50) {
        input = { held: false, justPressed: false, justReleased: true };
      } else {
        input = { held: true, justPressed: false, justReleased: false };
      }
    } else if (p.grounded) {
      const beforeStep = p.dir === 1 && px > 280 && px < 325;
      const needShelfCoin = !world.coins.find((c) => c.id === 'c1-3')!.collected;
      const beforeShelf =
        needShelfCoin && p.dir === 1 && px > shelf.x - 45 && px < shelf.x + 15 && p.y > shelf.y;
      if (beforeStep || beforeShelf) {
        input = { held: true, justPressed: true, justReleased: false };
      }
    } else if (p.nearestHookId && px < 620) {
      input = { held: true, justPressed: false, justReleased: false };
    } else if (p.vy < 0) {
      // Keep holding during jump ascent for full jump height
      input = { held: true, justPressed: false, justReleased: false };
    }

    stepSimulation(world, 1 / 60, input);
  }

  assert.equal(world.coinsCollected, 3, `Expected all 3 coins collected, got ${world.coinsCollected}`);
  assert.equal(world.status, 'victory_beat', 'Collecting all 3 coins in Level 1 should trigger victory');
});

test('Level 3 grapple swing climbs cleanly from ground to mid-right, upper-left, and top crown ledges', () => {
  const world = createWorld(getLevelById(3));
  const h1 = world.hooks[0];
  const h2 = world.hooks[1];

  // 1) From ground floor near center shaft, jump and hold onto h3-1 to swing UP onto mid-right ledge (row 10.2)
  world.player.x = h1.x - 90;
  world.player.y = 13 * 48 - world.player.h;
  world.player.dir = 1;
  world.player.vx = PHYSICS.RUN_SPEED;
  world.player.vy = 0;
  world.player.grounded = true;

  let reachedMidRight = false;
  for (let i = 0; i < 180; i++) {
    const p = world.player;
    let input: InputState = NO_INPUT;
    if (i === 0) {
      input = { held: true, justPressed: true, justReleased: false };
    } else if (p.hookId) {
      if (p.vx > 80 && p.vy < -60) {
        input = { held: false, justPressed: false, justReleased: true };
      } else {
        input = { held: true, justPressed: false, justReleased: false };
      }
    } else if (!p.grounded && p.y > 10.2 * 48) {
      input = { held: true, justPressed: false, justReleased: false };
    }
    stepSimulation(world, 1 / 60, input);
    if (p.grounded && Math.abs(p.y + p.h - 10.2 * 48) < 2 && p.x > 12.5 * 48) {
      reachedMidRight = true;
      break;
    }
  }
  assert.equal(reachedMidRight, true, 'Player must be able to swing/climb onto Level 3 mid-right ledge');

  // 2) From mid-right ledge running left, jump & swing on h3-2 to land on upper-left ledge (row 7.2)
  world.player.x = 13.5 * 48;
  world.player.y = 10.2 * 48 - world.player.h;
  world.player.dir = -1;
  world.player.vx = -PHYSICS.RUN_SPEED;
  world.player.vy = 0;
  world.player.grounded = true;
  world.player.lastHookId = null;
  world.player.hookCooldown = 0;

  let reachedUpperLeft = false;
  let releasedStep2 = false;
  for (let i = 0; i < 180; i++) {
    const p = world.player;
    let input: InputState = NO_INPUT;
    if (i === 0) {
      input = { held: true, justPressed: true, justReleased: false };
    } else if (p.hookId) {
      if (p.vx < -80 && p.vy < -160) {
        releasedStep2 = true;
        input = { held: false, justPressed: false, justReleased: true };
      } else {
        input = { held: true, justPressed: false, justReleased: false };
      }
    } else if (!releasedStep2 && !p.grounded && p.y > 7.2 * 48) {
      input = { held: true, justPressed: false, justReleased: false };
    }
    stepSimulation(world, 1 / 60, input);
    if (p.grounded && Math.abs(p.y + p.h - 7.2 * 48) < 2 && p.x < 9.8 * 48) {
      reachedUpperLeft = true;
      break;
    }
  }
  assert.equal(reachedUpperLeft, true, 'Player must be able to climb onto Level 3 upper-left ledge');

  // 3) From upper-left ledge running right, swing on h3-2 to reach top crown ledge (row 5.0)
  world.player.x = 8.2 * 48;
  world.player.y = 7.2 * 48 - world.player.h;
  world.player.dir = 1;
  world.player.vx = PHYSICS.RUN_SPEED;
  world.player.vy = 0;
  world.player.grounded = true;
  world.player.lastHookId = null;
  world.player.hookCooldown = 0;

  let reachedTopCrown = false;
  let releasedStep3 = false;
  for (let i = 0; i < 180; i++) {
    const p = world.player;
    let input: InputState = NO_INPUT;
    if (i === 0) {
      input = { held: true, justPressed: true, justReleased: false };
    } else if (p.hookId === h2.id) {
      if (p.vx > 40 && p.vy < -260) {
        releasedStep3 = true;
        input = { held: false, justPressed: false, justReleased: true };
      } else {
        input = { held: true, justPressed: false, justReleased: false };
      }
    } else if (!releasedStep3 && !p.grounded && p.y > 5.0 * 48) {
      input = { held: true, justPressed: false, justReleased: false };
    }
    stepSimulation(world, 1 / 60, input);
    if (p.grounded && Math.abs(p.y + p.h - 5.0 * 48) < 2 && p.x > 11.5 * 48) {
      reachedTopCrown = true;
      break;
    }
  }
  assert.equal(reachedTopCrown, true, 'Player must be able to climb onto Level 3 top-right crown ledge');
});



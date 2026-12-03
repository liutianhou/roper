import { TILE } from './levels';
import { SimWorld } from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  world: SimWorld,
  viewportW: number,
  viewportH: number,
  isTitleDemo: boolean
): void {
  const { theme, level, player } = world;

  // 1. Sky gradient backdrop
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewportH);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewportW, viewportH);

  // Compute responsive camera zoom so desktop & mobile both see generous level context
  const baseScale = Math.min(viewportW / 1060, viewportH / 680);
  const zoom = isTitleDemo
    ? Math.max(0.42, Math.min(0.9, Math.min(viewportW / 1260, viewportH / 780)))
    : Math.max(0.54, Math.min(1.16, baseScale));

  const viewWorldW = viewportW / zoom;
  const viewWorldH = viewportH / zoom;

  // Clamp camera within level bounds (or center if level is narrower than viewport)
  let camCenterX = world.camX;
  let camCenterY = world.camY;

  if (isTitleDemo) {
    // Stage Level 1 cleanly in the lower-middle zone leaving both upper sky & bottom margin unobstructed
    camCenterX = level.width * 0.48;
    camCenterY = level.height * 0.31;
  } else {
    const minCamX = viewWorldW * 0.5 - TILE * 0.5;
    const maxCamX = level.width - viewWorldW * 0.5 + TILE * 0.5;
    if (minCamX < maxCamX) {
      camCenterX = Math.max(minCamX, Math.min(maxCamX, camCenterX));
    } else {
      camCenterX = level.width * 0.5;
    }

    const minCamY = viewWorldH * 0.5 - TILE * 1.1;
    const maxCamY = level.height - viewWorldH * 0.5 + TILE * 0.6;
    if (minCamY < maxCamY) {
      camCenterY = Math.max(minCamY, Math.min(maxCamY, camCenterY));
    } else {
      camCenterY = level.height * 0.45;
    }
  }

  // Decaying squared trauma camera shake
  const shakeMag = world.trauma * world.trauma * 14;
  const shakeX = shakeMag > 0.1 ? Math.sin(world.simTime * 71) * shakeMag : 0;
  const shakeY = shakeMag > 0.1 ? Math.cos(world.simTime * 89) * shakeMag : 0;

  // 2. Parallax architectural monoliths (2 subtle planes in screen space)
  drawParallaxMonoliths(ctx, viewportW, viewportH, camCenterX, theme.monolithFar, 0.12, 0.58, 170);
  drawParallaxMonoliths(ctx, viewportW, viewportH, camCenterX, theme.monolithNear, 0.24, 0.72, 120);

  // Enter world-space transform
  ctx.save();
  ctx.translate(viewportW * 0.5 + shakeX, viewportH * 0.5 + shakeY);
  ctx.scale(zoom, zoom);
  ctx.translate(-camCenterX, -camCenterY);

  // 3. Subtle architectural drafting grid
  drawArchitecturalGrid(ctx, camCenterX, camCenterY, viewWorldW, viewWorldH, theme.gridLine);

  // 4. Rail tracks for moving platforms and patrol saws (telegraphed paths!)
  drawRailTracks(ctx, world);

  // 5. Platforms (solid & one-way)
  for (const plat of level.platforms) {
    if (plat.oneWay) {
      drawOneWayPlatform(ctx, plat.x, plat.y, plat.w, plat.h, theme.blockFill, theme.blockTop);
    } else {
      drawSolidBlock(ctx, plat.x, plat.y, plat.w, plat.h, theme.blockFill, theme.blockTop, theme.blockShadow);
    }
  }

  // 6. Moving platforms
  for (const mp of world.movingPlatforms) {
    drawMovingPlatform(ctx, mp.currX, mp.currY, mp.w, mp.h, theme.accent);
  }

  // 7. Crumble blocks
  for (const cb of world.crumbleBlocks) {
    drawCrumbleBlock(ctx, cb, world.simTime);
  }

  // 8. Bounce pads
  for (const bp of world.bouncePads) {
    drawBouncePad(ctx, bp);
  }

  // 9. Spikes
  for (const sp of level.spikes) {
    drawSpikes(ctx, sp);
  }

  // 10. Patrol saws
  for (const saw of world.saws) {
    drawSaw(ctx, saw);
  }

  // 11. Grapple hooks & targeting halo / preview tether
  drawHooksAndRope(ctx, world);

  // 12. Coins
  for (const coin of world.coins) {
    if (!coin.collected) {
      drawCoin(ctx, coin.x, coin.y, coin.bobPhase);
    }
  }

  // 13. Player trail & character
  if (player.alive) {
    drawPlayerTrail(ctx, world);
    drawPlayer(ctx, world);
  }

  // 14. Pooled particles
  drawParticles(ctx, world);

  ctx.restore();
}

function drawParallaxMonoliths(
  ctx: CanvasRenderingContext2D,
  vw: number,
  vh: number,
  camX: number,
  color: string,
  parallax: number,
  baseHeightRatio: number,
  spacing: number
): void {
  ctx.save();
  ctx.fillStyle = color;
  const offset = -(camX * parallax) % spacing;
  const count = Math.ceil(vw / spacing) + 3;
  for (let i = -1; i < count; i++) {
    const idx = Math.floor((camX * parallax) / spacing) + i;
    const hVar = Math.abs(Math.sin(idx * 1.7 + 0.6)) * vh * 0.24;
    const wVar = spacing * (0.42 + Math.abs(Math.cos(idx * 2.3)) * 0.28);
    const x = offset + i * spacing;
    const y = vh * baseHeightRatio - hVar;
    drawRoundedRect(ctx, x, y, wVar, vh - y + 20, 10);
    ctx.fill();
  }
  ctx.restore();
}

function drawArchitecturalGrid(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  color: string
): void {
  const step = TILE;
  const startX = Math.floor((camX - viewW * 0.6) / step) * step;
  const endX = camX + viewW * 0.6;
  const startY = Math.floor((camY - viewH * 0.6) / step) * step;
  const endY = camY + viewH * 0.6;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = startX; x <= endX; x += step) {
    ctx.moveTo(x, startY);
    ctx.lineTo(x, endY);
  }
  for (let y = startY; y <= endY; y += step) {
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawRailTracks(ctx: CanvasRenderingContext2D, world: SimWorld): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.setLineDash([7, 7]);
  ctx.lineWidth = 3;

  for (const mp of world.movingPlatforms) {
    const sx = mp.x + mp.w * 0.5;
    const sy = mp.y + mp.h * 0.5;
    const ex = mp.endX + mp.w * 0.5;
    const ey = mp.endY + mp.h * 0.5;
    ctx.strokeStyle = 'rgba(42, 47, 61, 0.22)';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(42, 47, 61, 0.35)';
    for (const [px, py] of [
      [sx, sy],
      [ex, ey],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.setLineDash([7, 7]);
  }

  for (const saw of world.saws) {
    ctx.strokeStyle = 'rgba(224, 72, 72, 0.28)';
    ctx.beginPath();
    ctx.moveTo(saw.x, saw.y);
    ctx.lineTo(saw.endX, saw.endY);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(224, 72, 72, 0.45)';
    for (const [px, py] of [
      [saw.x, saw.y],
      [saw.endX, saw.endY],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.setLineDash([7, 7]);
  }

  ctx.restore();
}

function drawSolidBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  topFill: string,
  shadow: string
): void {
  // Grounded architectural drop shadow
  ctx.fillStyle = shadow;
  drawRoundedRect(ctx, x + 5, y + 7, w, h, 7);
  ctx.fill();

  // Main block body
  ctx.fillStyle = fill;
  drawRoundedRect(ctx, x, y, w, h, 7);
  ctx.fill();

  // Crisp top architectural cap bevel
  const capH = Math.min(11, h * 0.35);
  ctx.fillStyle = topFill;
  drawRoundedRect(ctx, x + 2, y + 2, w - 4, capH, 5);
  ctx.fill();

  // Subtle top highlight hairline
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(x + 8, y + 3, Math.max(0, w - 16), 2);
}

function drawOneWayPlatform(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  topFill: string
): void {
  ctx.fillStyle = 'rgba(30, 34, 45, 0.12)';
  drawRoundedRect(ctx, x + 3, y + 6, w, h * 0.72, 6);
  ctx.fill();

  ctx.fillStyle = fill;
  drawRoundedRect(ctx, x, y, w, Math.max(14, h * 0.65), 6);
  ctx.fill();

  ctx.fillStyle = topFill;
  drawRoundedRect(ctx, x + 2, y + 2, w - 4, 6, 3);
  ctx.fill();

  // Subtle underside notch indicators showing pass-through capability
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  const dots = Math.max(2, Math.floor(w / 40));
  for (let i = 0; i < dots; i++) {
    const dx = x + ((i + 0.5) * w) / dots;
    ctx.beginPath();
    ctx.arc(dx, y + Math.max(14, h * 0.65) * 0.62, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMovingPlatform(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string
): void {
  ctx.fillStyle = 'rgba(30, 34, 45, 0.16)';
  drawRoundedRect(ctx, x + 4, y + 6, w, h, 7);
  ctx.fill();

  ctx.fillStyle = '#2A3346';
  drawRoundedRect(ctx, x, y, w, h, 7);
  ctx.fill();

  ctx.fillStyle = accent;
  drawRoundedRect(ctx, x + 6, y + 5, w - 12, 5, 2.5);
  ctx.fill();

  // Center axle bolt
  ctx.fillStyle = '#F7F3EA';
  ctx.beginPath();
  ctx.arc(x + w * 0.5, y + h * 0.62, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrumbleBlock(
  ctx: CanvasRenderingContext2D,
  cb: SimWorld['crumbleBlocks'][number],
  simTime: number
): void {
  if (cb.state === 'broken') {
    // Faint dashed ghost outline indicating it will reform
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(184, 108, 63, 0.35)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cb.x + 2, cb.y + 2, cb.w - 4, cb.h - 4, 6);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const jitterX = cb.state === 'shaking' ? Math.sin(simTime * 75) * 3.5 : 0;
  const jitterY = cb.state === 'shaking' ? Math.cos(simTime * 90) * 2 : 0;
  const x = cb.x + jitterX;
  const y = cb.y + jitterY;

  ctx.fillStyle = 'rgba(42, 30, 22, 0.14)';
  drawRoundedRect(ctx, x + 4, y + 5, cb.w, cb.h, 6);
  ctx.fill();

  ctx.fillStyle = cb.state === 'shaking' ? '#D67042' : '#B96B42';
  drawRoundedRect(ctx, x, y, cb.w, cb.h, 6);
  ctx.fill();

  ctx.fillStyle = '#D98C5F';
  drawRoundedRect(ctx, x + 2, y + 2, cb.w - 4, 7, 4);
  ctx.fill();

  // Crisp crack geometry
  ctx.strokeStyle = '#4A2616';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + cb.w * 0.32, y + 2);
  ctx.lineTo(x + cb.w * 0.4, y + cb.h * 0.52);
  ctx.lineTo(x + cb.w * 0.29, y + cb.h - 3);
  ctx.moveTo(x + cb.w * 0.68, y + 2);
  ctx.lineTo(x + cb.w * 0.61, y + cb.h * 0.58);
  ctx.lineTo(x + cb.w * 0.72, y + cb.h - 3);
  ctx.stroke();
}

function drawBouncePad(ctx: CanvasRenderingContext2D, bp: SimWorld['bouncePads'][number]): void {
  const c = bp.compress ?? 0;
  const squashY = c * 7;

  // Base plate
  ctx.fillStyle = '#1E222D';
  drawRoundedRect(ctx, bp.x + 4, bp.y + bp.h - 6, bp.w - 8, 7, 3);
  ctx.fill();

  // Coil zig-zag
  ctx.strokeStyle = '#3C4357';
  ctx.lineWidth = 3;
  ctx.beginPath();
  const left = bp.x + 14;
  const right = bp.x + bp.w - 14;
  const topY = bp.y + 5 + squashY;
  const botY = bp.y + bp.h - 5;
  ctx.moveTo(left, botY);
  ctx.lineTo(right, (topY + botY) * 0.5);
  ctx.lineTo(left, topY);
  ctx.stroke();

  // Mint-teal spring cap
  ctx.fillStyle = '#1FA88A';
  drawRoundedRect(ctx, bp.x, bp.y + squashY, bp.w, 10, 5);
  ctx.fill();

  ctx.fillStyle = '#5DE0C2';
  drawRoundedRect(ctx, bp.x + 6, bp.y + 2 + squashY, bp.w - 12, 3, 2);
  ctx.fill();
}

function drawSpikes(ctx: CanvasRenderingContext2D, sp: SimWorld['level']['spikes'][number]): void {
  const toothW = 18;
  const count = Math.max(2, Math.round(sp.w / toothW));
  const step = sp.w / count;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const tx = sp.x + i * step;
    const midX = tx + step * 0.5;
    const baseY = sp.y + sp.h;
    const tipY = sp.y;

    // Dark crimson right half
    ctx.fillStyle = '#B82E35';
    ctx.beginPath();
    ctx.moveTo(tx + 1, baseY);
    ctx.lineTo(midX, tipY);
    ctx.lineTo(tx + step - 1, baseY);
    ctx.closePath();
    ctx.fill();

    // Bright crimson left facet
    ctx.fillStyle = '#E84A4A';
    ctx.beginPath();
    ctx.moveTo(tx + 1, baseY);
    ctx.lineTo(midX, tipY);
    ctx.lineTo(midX, baseY);
    ctx.closePath();
    ctx.fill();

    // Crisp outline
    ctx.strokeStyle = '#2A161A';
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(tx + 1, baseY);
    ctx.lineTo(midX, tipY);
    ctx.lineTo(tx + step - 1, baseY);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawSaw(ctx: CanvasRenderingContext2D, saw: SimWorld['saws'][number]): void {
  ctx.save();
  ctx.translate(saw.currX, saw.currY);
  ctx.rotate(saw.angle);

  const teeth = 10;
  const outerR = saw.radius + 3;
  const innerR = saw.radius - 5;

  ctx.fillStyle = '#E04848';
  ctx.strokeStyle = '#2A161A';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Metallic center hub
  ctx.fillStyle = '#2A2F3D';
  ctx.beginPath();
  ctx.arc(0, 0, saw.radius * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F7F3EA';
  ctx.beginPath();
  ctx.arc(0, 0, saw.radius * 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawHooksAndRope(ctx: CanvasRenderingContext2D, world: SimWorld): void {
  const p = world.player;
  const pcx = p.x + p.w * 0.5;
  const pcy = p.y + p.h * 0.5;

  // Draw capture halos & preview tether line first
  for (const h of world.hooks) {
    const isActive = p.hookId === h.id;
    const isNearest = !p.hookId && p.nearestHookId === h.id && p.alive;

    // Subtle permanent range hint ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
    if (isActive) {
      ctx.strokeStyle = 'rgba(31, 168, 138, 0.24)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
    } else if (isNearest) {
      ctx.strokeStyle = 'rgba(255, 138, 30, 0.38)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 6]);
    } else {
      ctx.strokeStyle = 'rgba(42, 47, 61, 0.09)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 10]);
    }
    ctx.stroke();
    ctx.restore();

    // Soft dashed targeting preview when eligible
    if (isNearest) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 138, 30, 0.42)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(pcx, pcy);
      ctx.lineTo(h.x, h.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Draw taut active rope
  if (p.hookId && p.alive) {
    const activeHook = world.hooks.find((h) => h.id === p.hookId);
    if (activeHook) {
      ctx.save();
      // Rope outer casing
      ctx.strokeStyle = '#1E222D';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(activeHook.x, activeHook.y);
      ctx.lineTo(pcx, pcy);
      ctx.stroke();

      // Braided light rope core
      ctx.strokeStyle = '#F7EFE0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(activeHook.x, activeHook.y);
      ctx.lineTo(pcx, pcy);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Draw hook nodes themselves
  for (const h of world.hooks) {
    const isActive = p.hookId === h.id;
    const isNearest = !p.hookId && p.nearestHookId === h.id && p.alive;
    const pulseScale = 1 + (h.pulse ?? 0) * 0.25 + (isNearest ? Math.sin(world.simTime * 10) * 0.06 : 0);

    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.scale(pulseScale, pulseScale);

    // Subtle shadow
    ctx.fillStyle = 'rgba(30, 34, 45, 0.14)';
    ctx.beginPath();
    ctx.arc(2, 4, 15, 0, Math.PI * 2);
    ctx.fill();

    // Outer metallic ring
    ctx.fillStyle = isActive ? '#1FA88A' : isNearest ? world.theme.accent : '#2A2F3D';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();

    // Cream inner ring
    ctx.fillStyle = '#F7F3EA';
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Core pivot pin
    ctx.fillStyle = isActive ? '#1FA88A' : isNearest ? world.theme.accent : '#2A2F3D';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, phase: number): void {
  const bob = Math.sin(phase) * 4.5;
  const spinWidth = Math.max(0.28, Math.abs(Math.cos(phase * 0.85)));

  ctx.save();
  ctx.translate(x, y + bob);

  // Soft floor halo glow
  ctx.fillStyle = 'rgba(247, 201, 72, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(spinWidth, 1);

  // Dark crisp silhouette rim
  ctx.fillStyle = '#1E222D';
  ctx.beginPath();
  ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // Golden body
  ctx.fillStyle = '#F7C948';
  ctx.beginPath();
  ctx.arc(0, 0, 10.2, 0, Math.PI * 2);
  ctx.fill();

  // Warm inner facet
  ctx.fillStyle = '#E09F1F';
  drawRoundedRect(ctx, -3, -5.5, 6, 11, 2.5);
  ctx.fill();

  // Specular glint
  ctx.fillStyle = '#FFF9E0';
  ctx.beginPath();
  ctx.arc(-3.5, -4, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPlayerTrail(ctx: CanvasRenderingContext2D, world: SimWorld): void {
  const { player } = world;
  if (player.trail.length < 2) return;

  ctx.save();
  for (let i = 0; i < player.trail.length; i++) {
    const t = player.trail[i];
    const ratio = (i + 1) / player.trail.length;
    ctx.fillStyle = `rgba(255, 138, 30, ${t.alpha * 0.28 * ratio})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 4 + ratio * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, world: SimWorld): void {
  const p = world.player;
  const cx = p.x + p.w * 0.5;
  const footY = p.y + p.h;

  ctx.save();
  ctx.translate(cx, footY);

  // Subtle tilt into swing angle or horizontal velocity
  let tilt = 0;
  if (p.hookId) {
    tilt = Math.max(-0.5, Math.min(0.5, (p.ropeAngle - Math.PI * 0.5) * 0.55));
  } else if (!p.grounded) {
    tilt = Math.max(-0.22, Math.min(0.22, p.vx * 0.00055));
  } else {
    tilt = p.dir * 0.06;
  }

  ctx.rotate(tilt);
  ctx.scale(p.scaleX, p.scaleY);

  // Gait-synced little animated legs (never skate!)
  const stride = p.grounded ? Math.sin(p.walkDistance * 0.14) : 0.65;
  const legLiftA = p.grounded ? Math.max(0, -Math.cos(p.walkDistance * 0.14)) * 4 : 3;
  const legLiftB = p.grounded ? Math.max(0, Math.cos(p.walkDistance * 0.14)) * 4 : 1;

  ctx.fillStyle = '#1E222D';
  // Back leg
  drawRoundedRect(ctx, -7 - stride * 5, -9 - legLiftA, 5.5, 9, 2.5);
  ctx.fill();
  // Front leg
  drawRoundedRect(ctx, 1.5 + stride * 5, -9 - legLiftB, 5.5, 9, 2.5);
  ctx.fill();

  // Expressive trailing headband/ribbon fluttering opposite direction
  const ribbonWave = Math.sin(world.simTime * 16) * 3.5;
  ctx.fillStyle = '#E04848';
  ctx.strokeStyle = '#1E222D';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-p.dir * 12, -26);
  ctx.quadraticCurveTo(-p.dir * 22, -28 + ribbonWave, -p.dir * 27, -21 + ribbonWave);
  ctx.lineTo(-p.dir * 24, -17 + ribbonWave);
  ctx.quadraticCurveTo(-p.dir * 19, -22 + ribbonWave * 0.6, -p.dir * 12, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main rounded square-pill torso (iconic Roper golden-tangerine silhouette!)
  const bodyW = p.w;
  const bodyH = p.h - 6;
  const bodyX = -bodyW * 0.5;
  const bodyY = -bodyH - 5;

  // Crisp dark outline
  ctx.fillStyle = '#1E222D';
  drawRoundedRect(ctx, bodyX - 2.5, bodyY - 2.5, bodyW + 5, bodyH + 5, 11);
  ctx.fill();

  // Body fill (flashes white briefly on heavy hit)
  ctx.fillStyle = p.hitFlash > 0.2 ? '#FFFFFF' : '#FF9624';
  drawRoundedRect(ctx, bodyX, bodyY, bodyW, bodyH, 9);
  ctx.fill();

  // Warm top highlight band
  if (p.hitFlash <= 0.2) {
    ctx.fillStyle = '#FFB648';
    drawRoundedRect(ctx, bodyX + 3, bodyY + 2.5, bodyW - 6, 7, 4);
    ctx.fill();

    // Red headband stripe across forehead
    ctx.fillStyle = '#E04848';
    ctx.fillRect(bodyX + 1, bodyY + 6.5, bodyW - 2, 4);
  }

  // Expressive directional eyes
  const eyeOffsetX = p.dir * 4.2;
  const eyeY = bodyY + 15.5;
  const isBlinking = p.blinkTimer < 0;

  ctx.fillStyle = '#1E222D';
  if (isBlinking) {
    ctx.fillRect(eyeOffsetX - 6.5, eyeY, 4.5, 2);
    ctx.fillRect(eyeOffsetX + 2.5, eyeY, 4.5, 2);
  } else {
    // Left eye
    ctx.beginPath();
    ctx.arc(eyeOffsetX - 4.2, eyeY, 2.7, 0, Math.PI * 2);
    ctx.fill();
    // Right eye
    ctx.beginPath();
    ctx.arc(eyeOffsetX + 4.5, eyeY, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Tiny white eye highlights
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(eyeOffsetX - 3.3, eyeY - 0.9, 1, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + 5.4, eyeY - 0.9, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, world: SimWorld): void {
  ctx.save();
  for (const p of world.particles) {
    if (!p.active) continue;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

    if (p.kind === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3 * p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'confetti' || p.kind === 'shatter') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * (p.kind === 'confetti' ? 0.65 : 1));
      ctx.restore();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + p.alpha * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

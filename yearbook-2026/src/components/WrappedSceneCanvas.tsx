/*
 * Copyright (c) Huawei Technologies Co., Ltd. 2026-2026. All Rights Reserved.
 * MindIE-SD is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *          http://license.coscl.org.cn/MulanPSL2
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 */

import React, { useCallback, useEffect, useRef } from 'react';

interface PrintConfetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  color: string;
  life: number;
  maxLife: number;
  isCircle: boolean;
}

interface NoiseOrb {
  baseAngle: number;
  baseRadius: number;
  speed: number;
  size: number;
  isRed: boolean;
  phase: number;
}

interface NetNode {
  u: number;
  v: number;
  vx: number;
  vy: number;
  r: number;
  isRed: boolean;
}

interface FloatingGlyph {
  u: number;
  v: number;
  vy: number;
  text: string;
  size: number;
  alpha: number;
  isRed: boolean;
  phase: number;
}

const PRINT_CONFETTI_COLORS = ['#C91A21', '#E5393F', '#1D1A19', '#F0A8AC', '#C88D2A'];
const CODE_GLYPHS = ['+', '−', '{}', '<>', '//', '01', '[]', '::', 'λ', 'Δ', '∑', '→'];

function seeded(i: number, salt = 1): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function drawInkRidge(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseY: number,
  amp: number,
  phase: number,
  f1: number,
  f2: number,
  fillTop: string,
  fillBottom: string,
  strokeColor: string
) {
  const steps = 56;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let i = 0; i <= steps; i += 1) {
    const nx = i / steps;
    const x = nx * w;
    const wave =
      Math.sin(nx * f1 + phase) * amp * 0.56 +
      Math.sin(nx * f2 - phase * 0.65 + 1.1) * amp * 0.3 +
      Math.cos(nx * (f1 + f2) * 0.5 + phase * 0.35) * amp * 0.14;
    const y = baseY - Math.abs(wave) - wave * 0.25;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, baseY - amp * 1.3, 0, Math.min(h, baseY + h * 0.22));
  g.addColorStop(0, fillTop);
  g.addColorStop(1, fillBottom);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1;
  ctx.stroke();
}

interface WrappedSceneCanvasProps {
  slide: number;
  burstPoint?: { x: number; y: number; seq: number } | null;
  subtle?: boolean;
  className?: string;
}

/**
 * 11 Choreographed Red-White-Ink Printmaking Scenes with smooth cross-fade transitions:
 *   0 Welcome     : Ink mountains, drifting mist clouds, crimson sun & gliding sumi-ink birds
 *   1 Commits     : Diffusion denoising flow field (120 stippled noise particles swirling into clarity)
 *   2 Cadence     : Swaying sumi-ink reeds / bamboo silhouettes & rising monthly crimson halos
 *   3 Modules     : Ascend NPU tensor lattice grid with crimson compute pulses traveling along rails
 *   4 Work Mix    : Flowing multi-ribbon ink & vermilion calligraphy waves merging cleanly
 *   5 Footprint   : Letterpress proof sheet with drifting +, −, {}, <> glyphs & crop marks
 *   6 Hardware    : Rotating optical-lithography silicon wafer reticle & radial calipers
 *   7 Commits Log : Animated Git commit branch-and-merge tree with rising luminous merge pulses
 *   8 Co-Builders : Live collaborative constellation network forming crimson silk links & ripples
 *   9 Archetype   : Engraved rotating woodblock sunburst rays + ink ridges + continuous fireworks
 *  10 Summary     : Gallery corner registration marks + calm mist ridge + delicate celebration specks
 */
export const WrappedSceneCanvas: React.FC<WrappedSceneCanvasProps> = ({
  slide,
  burstPoint,
  subtle = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slideRef = useRef(slide);
  slideRef.current = slide;
  const confettiRef = useRef<PrintConfetti[]>([]);
  const sizeRef = useRef({ w: 640, h: 520 });

  const spawnBurst = useCallback((origins: Array<{ x: number; y: number }>, countPerOrigin: number) => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const next: PrintConfetti[] = [];
    origins.forEach((orig) => {
      for (let i = 0; i < countPerOrigin; i += 1) {
        const angle = (Math.PI * 2 * i) / countPerOrigin + (Math.random() - 0.5) * 0.52;
        const speed = 1.6 + Math.random() * 4.2;
        next.push({
          x: orig.x,
          y: orig.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.8,
          w: 4.2 + Math.random() * 5.2,
          h: 2.2 + Math.random() * 3.0,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.17,
          color: PRINT_CONFETTI_COLORS[Math.floor(Math.random() * PRINT_CONFETTI_COLORS.length)],
          life: 0,
          maxLife: 110 + Math.random() * 68,
          isCircle: i % 3 === 0,
        });
      }
    });
    confettiRef.current = [...confettiRef.current.slice(-140), ...next];
  }, []);

  // Continuous fireworks & confetti on Slides 9 & 10
  useEffect(() => {
    if (subtle || slide < 9) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const launch = () => {
      const { w, h } = sizeRef.current;
      const origins =
        slide === 9
          ? [
              { x: w * (0.18 + Math.random() * 0.22), y: h * (0.18 + Math.random() * 0.24) },
              { x: w * (0.6 + Math.random() * 0.22), y: h * (0.18 + Math.random() * 0.24) },
            ]
          : [{ x: w * (0.14 + Math.random() * 0.72), y: h * (0.14 + Math.random() * 0.2) }];
      spawnBurst(origins, slide === 9 ? 22 : 14);
    };

    const { w, h } = sizeRef.current;
    spawnBurst(
      [
        { x: w * 0.22, y: h * 0.26 },
        { x: w * 0.5, y: h * 0.2 },
        { x: w * 0.78, y: h * 0.26 },
      ],
      24
    );

    const timer = window.setInterval(launch, slide === 9 ? 2000 : 3400);
    return () => window.clearInterval(timer);
  }, [slide, subtle, spawnBurst]);

  // Tap-anywhere firework burst
  useEffect(() => {
    if (!burstPoint || subtle) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const lx = burstPoint.x - rect.left;
    const ly = burstPoint.y - rect.top;
    if (lx >= -40 && lx <= rect.width + 40 && ly >= -40 && ly <= rect.height + 40) {
      spawnBurst(
        [{ x: Math.max(20, Math.min(rect.width - 20, lx)), y: Math.max(20, Math.min(rect.height - 20, ly)) }],
        26
      );
    }
  }, [burstPoint, subtle, spawnBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width));
      const h = Math.max(240, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w, h };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
    } else {
      globalThis.addEventListener('resize', resize);
    }

    // Scene 1: 120 diffusion denoising particles
    const noiseOrbs: NoiseOrb[] = Array.from({ length: 120 }, (_, i) => ({
      baseAngle: seeded(i, 1) * Math.PI * 2,
      baseRadius: 0.14 + seeded(i, 2) * 0.44,
      speed: (seeded(i, 3) > 0.5 ? 1 : -1) * (0.18 + seeded(i, 4) * 0.35),
      size: 1.1 + seeded(i, 5) * 2.2,
      isRed: i % 4 === 0,
      phase: seeded(i, 6) * Math.PI * 2,
    }));

    // Scene 5: Drifting letterpress code glyphs
    const glyphs: FloatingGlyph[] = Array.from({ length: 28 }, (_, i) => ({
      u: 0.05 + seeded(i, 11) * 0.9,
      v: seeded(i, 12),
      vy: -0.00045 - seeded(i, 13) * 0.00055,
      text: CODE_GLYPHS[i % CODE_GLYPHS.length],
      size: 11 + Math.round(seeded(i, 14) * 9),
      alpha: 0.09 + seeded(i, 15) * 0.14,
      isRed: i % 4 === 0,
      phase: seeded(i, 16) * Math.PI * 2,
    }));

    // Scene 8: Collaborative constellation nodes
    const netNodes: NetNode[] = Array.from({ length: 26 }, (_, i) => ({
      u: 0.06 + seeded(i, 21) * 0.88,
      v: 0.08 + seeded(i, 22) * 0.84,
      vx: (seeded(i, 23) - 0.5) * 0.0009,
      vy: (seeded(i, 24) - 0.5) * 0.0008,
      r: 2.1 + seeded(i, 25) * 2.4,
      isRed: i % 3 === 0,
    }));

    // Smooth per-scene opacity cross-fade weights (11 scenes)
    const sceneWeights = Array.from({ length: 11 }, (_, idx) => (idx === slideRef.current ? 1 : 0));
    let tick = 0;

    // ------------------------------------------------------------------------
    // INDIVIDUAL SCENE RENDERERS (ALL STRICTLY IN RED / WARM PAPER / SUMI INK)
    // ------------------------------------------------------------------------

    // SCENE 0: Welcome — Ink mountains, drifting valley clouds, crimson sun & gliding sumi-ink birds
    const drawScene0Welcome = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha * (subtle ? 0.55 : 1);

      const isCompact = w < 460;
      const sunX = isCompact ? w * 0.86 : w * 0.77;
      const sunY = (isCompact ? h * 0.21 : h * 0.24) + Math.sin(tick * 0.5) * 4;
      const sunR = Math.min(w, h) * (isCompact ? 0.092 : 0.125);

      // Soft sun wash
      const wash = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.8);
      wash.addColorStop(0, 'rgba(201, 26, 33, 0.10)');
      wash.addColorStop(1, 'rgba(250, 247, 242, 0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);

      // Matte red sun
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fillStyle = '#C91A21';
      ctx.fill();

      // Gliding minimalist ink-wash birds across the upper sky
      for (let b = 0; b < 5; b += 1) {
        const progress = ((tick * 0.055 + b * 0.17) % 1.35) - 0.18;
        const bx = w * (0.18 + progress * 0.78);
        const by = h * (0.16 + Math.sin(progress * 4 + b) * 0.04 + b * 0.032);
        const wing = Math.sin(tick * 3.8 + b * 1.6) * 4.2;
        const span = 7.5 - b * 0.6;
        ctx.beginPath();
        ctx.moveTo(bx - span, by + wing * 0.6);
        ctx.quadraticCurveTo(bx - span * 0.45, by - 3.5 - wing * 0.4, bx, by);
        ctx.quadraticCurveTo(bx + span * 0.45, by - 3.5 - wing * 0.4, bx + span, by + wing * 0.6);
        ctx.strokeStyle = 'rgba(26, 23, 22, 0.42)';
        ctx.lineWidth = 1.25;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Layered ink mountains
      drawInkRidge(ctx, w, h, h * 0.74, 72, 0.2 + Math.sin(tick * 0.2) * 0.08, 4.1, 8.2, 'rgba(150,140,132,0.28)', 'rgba(245,239,231,0.1)', 'rgba(110,102,96,0.18)');
      drawInkRidge(ctx, w, h, h * 0.80, 62, 1.9 + Math.cos(tick * 0.24) * 0.07, 5.2, 9.6, 'rgba(54,48,46,0.34)', 'rgba(235,227,218,0.15)', 'rgba(35,31,30,0.25)');
      drawInkRidge(ctx, w, h, h * 0.86, 48, 3.4, 3.8, 8.9, 'rgba(26,23,22,0.44)', 'rgba(26,23,22,0.12)', 'rgba(21,19,18,0.35)');

      // Drifting translucent sumi-mist cloud bands across the valley
      for (let c = 0; c < 3; c += 1) {
        const cx = ((tick * (14 + c * 6) + c * w * 0.42) % (w + 260)) - 130;
        const cy = h * (0.64 + c * 0.075);
        const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 120);
        cg.addColorStop(0, 'rgba(250, 247, 242, 0.78)');
        cg.addColorStop(1, 'rgba(250, 247, 242, 0)');
        ctx.fillStyle = cg;
        ctx.fillRect(cx - 120, cy - 28, 240, 56);
      }

      // Gentle red water reflection lines
      const waterY = h * 0.88;
      ctx.fillStyle = 'rgba(246, 241, 234, 0.88)';
      ctx.fillRect(0, waterY, w, h - waterY);
      for (let r = 0; r < 3; r += 1) {
        const ry = waterY + 9 + r * 9;
        const half = sunR * (0.9 - r * 0.22);
        const sway = Math.sin(tick * 1.3 + r * 1.5) * 6;
        ctx.beginPath();
        ctx.moveTo(sunX - half + sway, ry);
        ctx.lineTo(sunX + half + sway, ry);
        ctx.strokeStyle = `rgba(201, 26, 33, ${(0.55 - r * 0.14).toFixed(2)})`;
        ctx.lineWidth = 2.4 - r * 0.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    };

    // SCENE 1: Big Commits — Diffusion Denoising Flow Field (noise particles swirling & converging into clarity)
    const drawScene1DenoisingField = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const cx = w * 0.5;
      const cy = h * 0.46;
      const maxDim = Math.min(w, h);

      // Breathing denoising wave pulses
      for (let ring = 0; ring < 4; ring += 1) {
        const phase = (tick * 0.28 + ring * 0.25) % 1;
        const rad = maxDim * (0.58 - phase * 0.46); // Converging inward: noise -> crystal
        const ringA = Math.sin(phase * Math.PI) * 0.22;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.strokeStyle = ring % 2 === 0 ? `rgba(201, 26, 33, ${ringA.toFixed(3)})` : `rgba(26, 23, 22, ${(ringA * 0.75).toFixed(3)})`;
        ctx.lineWidth = ring % 2 === 0 ? 1.2 : 0.9;
        ctx.setLineDash(ring % 2 === 0 ? [] : [4, 7]);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // 120 stippled diffusion particles orbiting and breathing radially
      for (let i = 0; i < noiseOrbs.length; i += 1) {
        const o = noiseOrbs[i];
        const ang = o.baseAngle + tick * o.speed;
        const breathe = 0.86 + Math.sin(tick * 1.15 + o.phase) * 0.14;
        const rPx = o.baseRadius * Math.max(w, h) * 0.72 * breathe;
        const x = cx + Math.cos(ang) * rPx;
        const y = cy + Math.sin(ang) * rPx * 0.76;
        // Skip dead center behind the big number for ultra-clean legibility
        if (Math.hypot(x - cx, y - cy) < maxDim * 0.16) continue;

        const op = 0.18 + 0.34 * (0.5 + 0.5 * Math.sin(tick * 1.8 + o.phase));
        ctx.beginPath();
        ctx.arc(x, y, o.size, 0, Math.PI * 2);
        ctx.fillStyle = o.isRed ? `rgba(201, 26, 33, ${op.toFixed(3)})` : `rgba(26, 23, 22, ${(op * 0.75).toFixed(3)})`;
        ctx.fill();

        // Delicate tangential motion trail on crimson particles
        if (o.isRed) {
          const prevAng = ang - o.speed * 0.16;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(cx + Math.cos(prevAng) * rPx, cy + Math.sin(prevAng) * rPx * 0.76);
          ctx.strokeStyle = `rgba(201, 26, 33, ${(op * 0.45).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    // SCENE 2: Monthly Cadence — Swaying Sumi-Ink Botanical Reeds & Rising Crimson Pulse Halos
    const drawScene2CadenceGarden = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;

      // Soft rising crimson pulse halos across the 12 months
      for (let i = 0; i < 6; i += 1) {
        const p = (tick * 0.22 + i * 0.17) % 1;
        const px = w * (0.1 + i * 0.16);
        const py = h * (0.94 - p * 0.76);
        const r = 6 + p * 22;
        const op = Math.sin(p * Math.PI) * 0.22;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(201, 26, 33, ${op.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Gentle swaying ink-wash reeds/bamboo stalks framing the left & right margins
      const stalks = [
        { x: w * 0.06, len: h * 0.42, phase: 0.2, redTip: true },
        { x: w * 0.11, len: h * 0.30, phase: 1.4, redTip: false },
        { x: w * 0.89, len: h * 0.34, phase: 2.3, redTip: false },
        { x: w * 0.94, len: h * 0.46, phase: 0.9, redTip: true },
      ];
      stalks.forEach((st) => {
        const sway = Math.sin(tick * 1.2 + st.phase) * 14;
        const tipX = st.x + sway;
        const tipY = h - st.len;
        ctx.beginPath();
        ctx.moveTo(st.x, h + 6);
        ctx.quadraticCurveTo(st.x + sway * 0.4, h - st.len * 0.5, tipX, tipY);
        ctx.strokeStyle = 'rgba(26, 23, 22, 0.22)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Delicate angled bamboo leaves
        for (let lf = 1; lf <= 3; lf += 1) {
          const t = lf * 0.28;
          const lx = st.x + sway * t * 0.85;
          const ly = h - st.len * t;
          const dir = lf % 2 === 0 ? 1 : -1;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.quadraticCurveTo(lx + dir * 16, ly - 8, lx + dir * 24, ly - 16 + sway * 0.15);
          ctx.strokeStyle = 'rgba(26, 23, 22, 0.18)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

        if (st.redTip) {
          ctx.beginPath();
          ctx.arc(tipX, tipY, 3.4, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(201, 26, 33, 0.65)';
          ctx.fill();
        }
      });

      ctx.restore();
    };

    // SCENE 3: Core Modules — Ascend NPU Tensor Lattice & Travelling Crimson Compute Pulses
    const drawScene3TensorLattice = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const cell = 44;

      // Subtle architectural grid
      ctx.strokeStyle = 'rgba(26, 23, 22, 0.065)';
      ctx.lineWidth = 1;
      for (let x = (w % cell) / 2; x < w; x += cell) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = (h % cell) / 2; y < h; y += cell) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Travelling crimson compute pulses along horizontal & vertical bus rails
      const ox = (w % cell) / 2;
      const oy = (h % cell) / 2;
      for (let p = 0; p < 7; p += 1) {
        const horiz = p % 2 === 0;
        const speed = 0.22 + (p % 3) * 0.08;
        const prog = (tick * speed + p * 0.29) % 1;
        if (horiz) {
          const row = Math.max(1, Math.min(Math.floor(h / cell) - 1, 1 + ((p * 2) % Math.max(2, Math.floor(h / cell) - 1))));
          const py = oy + row * cell;
          const px = prog * w;
          const grad = ctx.createLinearGradient(px - 68, py, px, py);
          grad.addColorStop(0, 'rgba(201, 26, 33, 0)');
          grad.addColorStop(1, 'rgba(201, 26, 33, 0.52)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px - 68, py);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.fillStyle = '#C91A21';
          ctx.fillRect(px - 2.5, py - 2.5, 5, 5);
        } else {
          const col = Math.max(1, Math.min(Math.floor(w / cell) - 1, 2 + ((p * 3) % Math.max(2, Math.floor(w / cell) - 2))));
          const px = ox + col * cell;
          const py = prog * h;
          const grad = ctx.createLinearGradient(px, py - 60, px, py);
          grad.addColorStop(0, 'rgba(26, 23, 22, 0)');
          grad.addColorStop(1, 'rgba(26, 23, 22, 0.34)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(px, py - 60);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.fillStyle = 'rgba(201, 26, 33, 0.78)';
          ctx.fillRect(px - 2.2, py - 2.2, 4.4, 4.4);
        }
      }

      // Highlighted breathing tensor tiles in the corners
      const tiles = [
        [1, 1],
        [Math.floor(w / cell) - 2, 1],
        [Math.floor(w / cell) - 2, Math.floor(h / cell) - 2],
        [2, Math.floor(h / cell) - 2],
      ];
      tiles.forEach(([tc, tr], idx) => {
        const pulse = 0.05 + 0.08 * (0.5 + 0.5 * Math.sin(tick * 2.2 + idx * 1.5));
        ctx.fillStyle = idx % 2 === 0 ? `rgba(201, 26, 33, ${pulse.toFixed(3)})` : `rgba(26, 23, 22, ${pulse.toFixed(3)})`;
        ctx.fillRect(ox + tc * cell + 4, oy + tr * cell + 4, cell - 8, cell - 8);
      });
      ctx.restore();
    };

    // SCENE 4: Work Type Mix — Flowing Sumi-Ink & Vermilion Calligraphy Ribbons
    const drawScene4CalligraphyRibbons = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const ribbons = [
        { y: h * 0.24, amp: 24, freq: 2.8, speed: 0.75, color: 'rgba(201, 26, 33, 0.22)', width: 14 },
        { y: h * 0.34, amp: 18, freq: 3.4, speed: -0.6, color: 'rgba(26, 23, 22, 0.11)', width: 10 },
        { y: h * 0.78, amp: 28, freq: 2.4, speed: 0.9, color: 'rgba(201, 26, 33, 0.28)', width: 18 },
        { y: h * 0.85, amp: 20, freq: 3.1, speed: -0.7, color: 'rgba(26, 23, 22, 0.16)', width: 12 },
      ];
      ribbons.forEach((rb, idx) => {
        ctx.beginPath();
        for (let i = 0; i <= 60; i += 1) {
          const nx = i / 60;
          const x = nx * w;
          const y =
            rb.y +
            Math.sin(nx * Math.PI * rb.freq + tick * rb.speed + idx) * rb.amp +
            Math.cos(nx * Math.PI * 1.5 - tick * 0.4) * (rb.amp * 0.35);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rb.color;
        ctx.lineWidth = rb.width;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Crisp ink center spine
        ctx.strokeStyle = idx % 2 === 0 ? 'rgba(201, 26, 33, 0.38)' : 'rgba(26, 23, 22, 0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
      ctx.restore();
    };

    // SCENE 5: Code Footprint — Letterpress Proof Sheet with Floating +, −, {}, <> Glyphs & Crop Marks
    const drawScene5Letterpress = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;

      // Subtle ruled manuscript baseline lines
      ctx.strokeStyle = 'rgba(26, 23, 22, 0.055)';
      ctx.lineWidth = 1;
      for (let y = 52; y < h - 30; y += 34) {
        ctx.beginPath();
        ctx.moveTo(28, y);
        ctx.lineTo(w - 28, y);
        ctx.stroke();
      }
      // Red left margin rule (classic notebook / proof galley!)
      ctx.strokeStyle = 'rgba(201, 26, 33, 0.22)';
      ctx.beginPath();
      ctx.moveTo(56, 20);
      ctx.lineTo(56, h - 20);
      ctx.stroke();

      // Floating typographic code marks
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i];
        if (!reduced) {
          g.v += g.vy;
          if (g.v < -0.05) g.v = 1.05;
        }
        const x = g.u * w + Math.sin(tick * 0.9 + g.phase) * 8;
        const y = g.v * h;
        const fadeEdge = Math.min(1, Math.min(g.v * 5, (1 - g.v) * 5));
        const op = Math.max(0, g.alpha * fadeEdge * 1.45);
        ctx.font = `600 ${g.size}px "JetBrains Mono", monospace`;
        ctx.fillStyle = g.isRed ? `rgba(201, 26, 33, ${op.toFixed(3)})` : `rgba(26, 23, 22, ${op.toFixed(3)})`;
        ctx.fillText(g.text, x, y);
      }
      ctx.restore();
    };

    // SCENE 6: Ascend Hardware — Rotating Optical-Lithography Silicon Wafer Reticle & Calipers
    const drawScene6Lithography = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const cx = w * 0.82;
      const cy = h * 0.5;
      const R = Math.min(w, h) * 0.46;

      ctx.translate(cx, cy);

      // Slowly rotating segmented wafer rings
      const rings = [
        { r: R * 0.42, rot: tick * 0.28, color: 'rgba(201, 26, 33, 0.34)', lw: 1.5, dash: [18, 10] },
        { r: R * 0.66, rot: -tick * 0.18, color: 'rgba(26, 23, 22, 0.20)', lw: 1.1, dash: [6, 8] },
        { r: R * 0.92, rot: tick * 0.12, color: 'rgba(201, 26, 33, 0.22)', lw: 1.2, dash: [28, 14] },
      ];
      rings.forEach((rg) => {
        ctx.save();
        ctx.rotate(rg.rot);
        ctx.beginPath();
        ctx.setLineDash(rg.dash);
        ctx.arc(0, 0, rg.r, 0, Math.PI * 2);
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = rg.lw;
        ctx.stroke();
        ctx.restore();
      });
      ctx.setLineDash([]);

      // Precision radial degree ticks
      ctx.save();
      ctx.rotate(-tick * 0.08);
      for (let t = 0; t < 36; t += 1) {
        const a = (t / 36) * Math.PI * 2;
        const inner = t % 3 === 0 ? R * 0.74 : R * 0.78;
        const outer = R * 0.83;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
        ctx.strokeStyle = t % 9 === 0 ? 'rgba(201, 26, 33, 0.55)' : 'rgba(26, 23, 22, 0.18)';
        ctx.lineWidth = t % 3 === 0 ? 1.3 : 0.8;
        ctx.stroke();
      }
      ctx.restore();

      // Core die square with orbiting scanning pulse
      const die = R * 0.22;
      ctx.strokeStyle = 'rgba(201, 26, 33, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-die / 2, -die / 2, die, die);
      ctx.fillStyle = 'rgba(201, 26, 33, 0.08)';
      ctx.fillRect(-die / 2, -die / 2, die, die);

      const scanA = tick * 0.9;
      ctx.beginPath();
      ctx.arc(Math.cos(scanA) * R * 0.66, Math.sin(scanA) * R * 0.66, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = '#C91A21';
      ctx.fill();

      ctx.restore();
    };

    // SCENE 7: Notable Commits — Animated Git Mainline & Feature Branch Merge Tree
    const drawScene7GitTree = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const mainX = w * 0.91;
      const b1X = w * 0.84;
      const b2X = w * 0.08;

      // Vertical crimson mainline rail
      ctx.strokeStyle = 'rgba(201, 26, 33, 0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mainX, 24);
      ctx.lineTo(mainX, h - 24);
      ctx.stroke();

      // Feature branches curving cleanly into mainline
      const merges = [0.22, 0.5, 0.78];
      merges.forEach((m, idx) => {
        const my = h * m;
        const startY = my + 74;
        ctx.beginPath();
        ctx.moveTo(b1X, startY);
        ctx.bezierCurveTo(b1X, my + 24, mainX, my + 24, mainX, my);
        ctx.strokeStyle = 'rgba(26, 23, 22, 0.22)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Merge node ring
        const pulse = 5 + Math.sin(tick * 2.4 + idx * 1.8) * 1.8;
        ctx.beginPath();
        ctx.arc(mainX, my, pulse, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(201, 26, 33, 0.14)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mainX, my, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = '#C91A21';
        ctx.fill();
      });

      // Rising commit pulse travelling continuously up mainline
      const pulseY = h - 24 - ((tick * 58) % (h - 48));
      const pg = ctx.createLinearGradient(mainX, pulseY + 48, mainX, pulseY);
      pg.addColorStop(0, 'rgba(201, 26, 33, 0)');
      pg.addColorStop(1, 'rgba(201, 26, 33, 0.75)');
      ctx.strokeStyle = pg;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(mainX, pulseY + 48);
      ctx.lineTo(mainX, pulseY);
      ctx.stroke();

      // Subtle mirrored git rail on far left
      ctx.strokeStyle = 'rgba(26, 23, 22, 0.10)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(b2X, 34);
      ctx.lineTo(b2X, h - 34);
      ctx.stroke();
      const leftDotY = 34 + ((tick * 34) % (h - 68));
      ctx.beginPath();
      ctx.arc(b2X, leftDotY, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(201, 26, 33, 0.55)';
      ctx.fill();

      ctx.restore();
    };

    // SCENE 8: Co-Builders — Live Collaborative Constellation Mesh & Twin Resonance Ripples
    const drawScene8Constellation = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;

      // Twin gentle expanding resonance ripples near top bridge
      [w * 0.24, w * 0.76].forEach((rx, idx) => {
        const p = (tick * 0.32 + idx * 0.5) % 1;
        ctx.beginPath();
        ctx.arc(rx, h * 0.34, 18 + p * 88, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(201, 26, 33, ${(Math.sin(p * Math.PI) * 0.22).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // Move constellation nodes smoothly
      for (let i = 0; i < netNodes.length; i += 1) {
        const n = netNodes[i];
        if (!reduced) {
          n.u += n.vx;
          n.v += n.vy;
          if (n.u < 0.04 || n.u > 0.96) n.vx *= -1;
          if (n.v < 0.06 || n.v > 0.94) n.vy *= -1;
        }
      }

      // Draw silk links between close nodes
      const maxDist = Math.min(w, h) * 0.24;
      for (let i = 0; i < netNodes.length; i += 1) {
        const a = netNodes[i];
        const ax = a.u * w;
        const ay = a.v * h;
        for (let j = i + 1; j < netNodes.length; j += 1) {
          const b = netNodes[j];
          const bx = b.u * w;
          const by = b.v * h;
          const d = Math.hypot(ax - bx, ay - by);
          if (d < maxDist) {
            const strength = (1 - d / maxDist) * 0.34;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.strokeStyle =
              a.isRed || b.isRed
                ? `rgba(201, 26, 33, ${strength.toFixed(3)})`
                : `rgba(26, 23, 22, ${(strength * 0.72).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (let i = 0; i < netNodes.length; i += 1) {
        const n = netNodes[i];
        ctx.beginPath();
        ctx.arc(n.u * w, n.v * h, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.isRed ? 'rgba(201, 26, 33, 0.55)' : 'rgba(26, 23, 22, 0.28)';
        ctx.fill();
      }
      ctx.restore();
    };

    // SCENE 9: Archetype Coronation — Rotating Engraved Sunburst Print Rays + Sweeping Mountains
    const drawScene9Coronation = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const cx = w * 0.5;
      const cy = h * 0.32;
      const maxR = Math.max(w, h) * 0.65;

      // Slowly rotating fine engraved woodblock sunburst rays
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tick * 0.08);
      for (let i = 0; i < 32; i += 1) {
        const a = (i / 32) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 58, Math.sin(a) * 58);
        ctx.lineTo(Math.cos(a) * maxR, Math.sin(a) * maxR);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(201, 26, 33, 0.11)' : 'rgba(26, 23, 22, 0.055)';
        ctx.lineWidth = i % 4 === 0 ? 1.3 : 0.8;
        ctx.stroke();
      }
      ctx.restore();

      // Concentric red halo behind emblem
      const halo = ctx.createRadialGradient(cx, cy, 18, cx, cy, 175);
      halo.addColorStop(0, 'rgba(201, 26, 33, 0.18)');
      halo.addColorStop(0.6, 'rgba(201, 26, 33, 0.05)');
      halo.addColorStop(1, 'rgba(250, 247, 242, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Sweeping dark ink mountains anchoring the lower stage
      drawInkRidge(ctx, w, h, h * 0.84, 62, 0.8 + Math.sin(tick * 0.25) * 0.1, 4.4, 8.8, 'rgba(130,120,114,0.22)', 'rgba(245,239,231,0.08)', 'rgba(100,92,88,0.16)');
      drawInkRidge(ctx, w, h, h * 0.90, 46, 2.5, 5.2, 9.8, 'rgba(32,28,27,0.34)', 'rgba(32,28,27,0.08)', 'rgba(21,19,18,0.25)');
      ctx.restore();
    };

    // SCENE 10: Final Collector Postcard — Refined Gallery Corner Registration Marks & Calm Mist Horizon
    const drawScene10Summary = (w: number, h: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;

      // Minimalist archival corner crop marks
      const pad = 16;
      const len = 14;
      ctx.strokeStyle = 'rgba(201, 26, 33, 0.28)';
      ctx.lineWidth = 1.1;
      [
        [pad, pad, 1, 1],
        [w - pad, pad, -1, 1],
        [pad, h - pad, 1, -1],
        [w - pad, h - pad, -1, -1],
      ].forEach(([x, y, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(x + dx * len, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * len);
        ctx.stroke();
      });

      // Soft calm misty ridge hugging the very bottom edge (leaves top 11/11 counter 100% crisp)
      drawInkRidge(ctx, w, h, h * 0.92, 34, 1.4 + Math.sin(tick * 0.2) * 0.08, 3.8, 7.6, 'rgba(70,64,60,0.18)', 'rgba(245,239,231,0.05)', 'rgba(50,45,42,0.14)');
      ctx.restore();
    };

    const sceneRenderers = [
      drawScene0Welcome,
      drawScene1DenoisingField,
      drawScene2CadenceGarden,
      drawScene3TensorLattice,
      drawScene4CalligraphyRibbons,
      drawScene5Letterpress,
      drawScene6Lithography,
      drawScene7GitTree,
      drawScene8Constellation,
      drawScene9Coronation,
      drawScene10Summary,
    ];

    const renderLoop = () => {
      tick += reduced ? 0 : 0.015;
      const { w, h } = sizeRef.current;
      const active = Math.max(0, Math.min(10, slideRef.current));

      // Warm archival cotton paper base
      const paperGrad = ctx.createLinearGradient(0, 0, 0, h);
      paperGrad.addColorStop(0, '#FDFBF8');
      paperGrad.addColorStop(0.7, '#FAF7F2');
      paperGrad.addColorStop(1, '#F5EFE7');
      ctx.fillStyle = paperGrad;
      ctx.fillRect(0, 0, w, h);

      // Smooth cross-fade across all 11 bespoke scenes
      const fadeSpeed = reduced ? 1 : 0.1;
      for (let i = 0; i < sceneWeights.length; i += 1) {
        const targetW = i === active ? 1 : 0;
        sceneWeights[i] += (targetW - sceneWeights[i]) * fadeSpeed;
        if (sceneWeights[i] > 0.01) {
          sceneRenderers[i](w, h, sceneWeights[i]);
        }
      }

      // Celebratory print confetti & fireworks on top of scene
      const nextConfetti: PrintConfetti[] = [];
      for (let i = 0; i < confettiRef.current.length; i += 1) {
        const p = confettiRef.current[i];
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.085;
        p.vx *= 0.988;
        p.rot += p.vrot;
        const opacity = Math.max(0, 1 - p.life / p.maxLife);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = opacity * 0.88;
        ctx.fillStyle = p.color;
        if (p.isCircle) {
          ctx.beginPath();
          ctx.arc(0, 0, p.h * 0.72, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
        nextConfetti.push(p);
      }
      confettiRef.current = nextConfetti;

      if (!reduced) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    renderLoop();
    return () => {
      if (ro) ro.disconnect();
      else globalThis.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [subtle]);

  return <canvas ref={canvasRef} className={`wrapped-scene-canvas ${className}`} aria-hidden="true" />;
};

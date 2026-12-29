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

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Compass } from 'lucide-react';

interface ConfettiPiece {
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
  shape: 'rect' | 'dot';
}

// Bright paper-confetti celebration palette matching Red & White archival print aesthetic
const CELEBRATION_COLORS = ['#C91A21', '#E5393F', '#181615', '#F1A6AA', '#D6942A'];

export const WrappedCanvasBackdrop: React.FC<{
  slide: number;
  continuousCelebration?: boolean;
  burstPoint?: { x: number; y: number; seq: number } | null;
}> = ({ slide, continuousCelebration = false, burstPoint }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiRef = useRef<ConfettiPiece[]>([]);

  const spawnBurst = useCallback(
    (origins: Array<{ x: number; y: number }>, countPerOrigin: number) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const nextPieces: ConfettiPiece[] = [];
      origins.forEach((origin) => {
        for (let i = 0; i < countPerOrigin; i += 1) {
          const angle = (Math.PI * 2 * i) / countPerOrigin + (Math.random() - 0.5) * 0.45;
          const speed = 2.0 + Math.random() * 5.4;
          nextPieces.push({
            x: origin.x,
            y: origin.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.2,
            w: 4 + Math.random() * 5,
            h: 2.2 + Math.random() * 3,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.18,
            color: CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)],
            life: 0,
            maxLife: 110 + Math.random() * 65,
            shape: i % 3 === 0 ? 'dot' : 'rect',
          });
        }
      });
      confettiRef.current = [...confettiRef.current.slice(-150), ...nextPieces];
    },
    []
  );

  // Continuous paper-confetti celebration on final slides (10–11)
  useEffect(() => {
    if (!continuousCelebration) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const launchWave = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const origins =
        slide === 9
          ? [
              { x: w * (0.14 + Math.random() * 0.18), y: h * (0.18 + Math.random() * 0.2) },
              { x: w * (0.68 + Math.random() * 0.18), y: h * (0.18 + Math.random() * 0.2) },
            ]
          : [{ x: w * (0.16 + Math.random() * 0.68), y: h * (0.14 + Math.random() * 0.2) }];
      spawnBurst(origins, slide === 9 ? 24 : 18);
    };

    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst(
      [
        { x: w * 0.2, y: h * 0.26 },
        { x: w * 0.5, y: h * 0.18 },
        { x: w * 0.8, y: h * 0.26 },
      ],
      26
    );

    const intervalMs = slide === 9 ? 2200 : 3500;
    const timer = window.setInterval(launchWave, intervalMs);
    return () => window.clearInterval(timer);
  }, [continuousCelebration, slide, spawnBurst]);

  useEffect(() => {
    if (!burstPoint) return;
    spawnBurst([{ x: burstPoint.x, y: burstPoint.y }], 28);
  }, [burstPoint, spawnBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const active: ConfettiPiece[] = [];
      for (let i = 0; i < confettiRef.current.length; i += 1) {
        const p = confettiRef.current[i];
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.11;
        p.vx *= 0.988;
        p.rot += p.vrot;
        const opacity = Math.max(0, 1 - p.life / p.maxLife);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = opacity * 0.88;
        ctx.fillStyle = p.color;
        if (p.shape === 'dot') {
          ctx.beginPath();
          ctx.arc(0, 0, p.h * 0.72, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
        active.push(p);
      }
      confettiRef.current = active;

      if (!reduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="wrapped-fx-canvas" aria-hidden="true" />;
};

export const AnimatedNumber: React.FC<{
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  format?: (n: number) => string;
  className?: string;
}> = ({ value, duration = 850, prefix = '', suffix = '', format, className = '' }) => {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    let start: number | null = null;
    let raf = 0;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        raf = window.requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };
    setDisplay(0);
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [value, duration]);

  const text = format ? format(display) : String(display);
  return (
    <span className={className}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
};

/**
 * Tactile 3D Archival Postcard Tilt Container:
 * Smooth mouse / mobile gyroscope 3D tilt with subtle pearlescent paper-gloss sheen
 * and dynamic elevation shadow — zero harsh linear white bar.
 */
export const TiltPosterCard: React.FC<{
  children: React.ReactNode;
  locale?: 'zh' | 'en';
  className?: string;
}> = ({ children, locale = 'zh', className = '' }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef({ rx: 0, ry: 0, active: false });
  const currentRef = useRef({ rx: 0, ry: 0 });
  const [gyroState, setGyroState] = useState<'idle' | 'active' | 'needs-permission'>('idle');

  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (typeof DevOrient.requestPermission === 'function' && isTouch) {
      setGyroState('needs-permission');
      return;
    }

    const onOrient = (ev: DeviceOrientationEvent) => {
      if (ev.beta === null || ev.gamma === null) return;
      const clamp = (v: number, lim: number) => Math.max(-lim, Math.min(lim, v));
      targetRef.current = {
        rx: clamp((42 - ev.beta) / 3.2, 10),
        ry: clamp(ev.gamma / 2.6, 12),
        active: true,
      };
      setGyroState('active');
    };

    window.addEventListener('deviceorientation', onOrient, true);
    return () => window.removeEventListener('deviceorientation', onOrient, true);
  }, []);

  const requestGyroPermission = async () => {
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DevOrient?.requestPermission !== 'function') return;
    try {
      const res = await DevOrient.requestPermission();
      if (res === 'granted') {
        const onOrient = (ev: DeviceOrientationEvent) => {
          if (ev.beta === null || ev.gamma === null) return;
          const clamp = (v: number, lim: number) => Math.max(-lim, Math.min(lim, v));
          targetRef.current = {
            rx: clamp((42 - ev.beta) / 3.2, 10),
            ry: clamp(ev.gamma / 2.6, 12),
            active: true,
          };
        };
        window.addEventListener('deviceorientation', onOrient, true);
        setGyroState('active');
      }
    } catch {
      // Ignore permission rejection
    }
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const animate = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      cur.rx += (tgt.rx - cur.rx) * 0.1;
      cur.ry += (tgt.ry - cur.ry) * 0.1;

      const el = cardRef.current;
      if (el) {
        const intensity = Math.min(1, Math.hypot(cur.rx, cur.ry) / 10);
        const lightAngle = (Math.atan2(cur.rx, cur.ry) * 180) / Math.PI + 135;
        const shadowX = (-cur.ry * 1.4).toFixed(1);
        const shadowY = (cur.rx * 1.4 + 18).toFixed(1);

        el.style.setProperty('--rx', `${cur.rx.toFixed(2)}deg`);
        el.style.setProperty('--ry', `${cur.ry.toFixed(2)}deg`);
        el.style.setProperty('--light-angle', `${lightAngle.toFixed(1)}deg`);
        el.style.setProperty('--tilt-intensity', intensity.toFixed(3));
        el.style.setProperty('--sx', `${shadowX}px`);
        el.style.setProperty('--sy', `${shadowY}px`);
      }

      raf = window.requestAnimationFrame(animate);
    };
    raf = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current = {
      rx: -ny * 8.5,
      ry: nx * 10.5,
      active: true,
    };
  };

  const handleLeave = () => {
    if (gyroState !== 'active') {
      targetRef.current = { rx: 0, ry: 0, active: false };
    }
  };

  return (
    <div className={`tilt-card-scene ${className}`}>
      <div
        ref={cardRef}
        className="tilt-card-shell"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <div className="tilt-card-rim" aria-hidden="true" />
        <div className="tilt-card-content">{children}</div>
        <div className="tilt-card-sheen" aria-hidden="true" />
      </div>

      {gyroState === 'needs-permission' && (
        <button type="button" className="gyro-enable-btn" onClick={requestGyroPermission}>
          <Compass size={14} />
          <span>{locale === 'zh' ? '开启重力感应翻转' : 'Enable motion tilt'}</span>
        </button>
      )}
    </div>
  );
};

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

import React, { useEffect, useState } from 'react';

const PALETTE = [
  { bg: '#FDF2F2', fg: '#C91A21', ring: 'rgba(201, 26, 33, 0.28)' },
  { bg: '#F4F1EC', fg: '#1E1B1A', ring: 'rgba(21, 19, 18, 0.18)' },
  { bg: '#FCEAEA', fg: '#A5141A', ring: 'rgba(201, 26, 33, 0.24)' },
  { bg: '#EFECE7', fg: '#35302E', ring: 'rgba(21, 19, 18, 0.16)' },
  { bg: '#FAF5F5', fg: '#B81D24', ring: 'rgba(201, 26, 33, 0.22)' },
];

export function hashHandle(handle: string): number {
  let h = 2166136261;
  for (let i = 0; i < handle.length; i += 1) {
    h ^= handle.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getInitials(handle: string): string {
  const cleaned = handle.replace(/^@/, '').replace(/[^a-zA-Z0-9_-]/g, '');
  const parts = cleaned.split(/[_-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || 'SD';
}

export function getAvatarColors(handle: string) {
  return PALETTE[hashHandle(handle) % PALETTE.length];
}

export const AvatarMonogram: React.FC<{
  handle: string;
  avatarUrl?: string;
  size?: number;
  className?: string;
}> = ({ handle, avatarUrl, size = 40, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const colors = getAvatarColors(handle);
  const initials = getInitials(handle);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl, handle]);

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={handle}
        width={size}
        height={size}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`gc-avatar-img ${className}`}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
          display: 'block',
          border: '1px solid var(--hairline-strong)',
          backgroundColor: '#F4F1EC',
        }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      className={className}
      aria-hidden="true"
      style={{ flexShrink: 0, borderRadius: '50%', display: 'block' }}
    >
      <circle cx="22" cy="22" r="22" fill={colors.bg} />
      <circle cx="22" cy="22" r="20.8" fill="none" stroke={colors.ring} strokeWidth="1.1" />
      <text
        x="22"
        y="23"
        textAnchor="middle"
        dominantBaseline="central"
        fill={colors.fg}
        fontSize="14"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, PingFang SC, sans-serif"
      >
        {initials}
      </text>
    </svg>
  );
};

/**
 * Red & White Archival Print Seal Emblem (replaces dark neon medallion).
 */
export const ArchetypeEmblem: React.FC<{ archetypeId: string; size?: number }> = ({
  archetypeId,
  size = 56,
}) => {
  const strokeMain = '#151312';
  const accent = '#C91A21';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <circle cx="32" cy="32" r="30" fill="#FFFFFF" stroke={accent} strokeWidth="1.4" strokeOpacity="0.4" />
      <circle
        cx="32"
        cy="32"
        r="25"
        fill="#FDF5F5"
        stroke={accent}
        strokeWidth="0.9"
        strokeDasharray="2.5 3"
        strokeOpacity="0.55"
      />

      {archetypeId === 'kernel' && (
        <g stroke={strokeMain} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="32,14 48,23 48,41 32,50 16,41 16,23" stroke={accent} />
          <polygon points="32,22 41,27 41,37 32,42 23,37 23,27" />
          <circle cx="32" cy="32" r="2.8" fill={accent} stroke="none" />
        </g>
      )}

      {archetypeId === 'quant' && (
        <g stroke={strokeMain} strokeWidth="1.8" fill="none" strokeLinecap="round">
          <rect x="17" y="17" width="12" height="12" rx="2" stroke={accent} />
          <rect x="35" y="17" width="12" height="12" rx="2" />
          <rect x="17" y="35" width="12" height="12" rx="2" />
          <rect x="35" y="35" width="12" height="12" rx="2" fill={accent} fillOpacity="0.18" stroke={accent} />
        </g>
      )}

      {archetypeId === 'attention' && (
        <g stroke={strokeMain} strokeWidth="1.8" fill="none" strokeLinecap="round">
          <path d="M14 32 Q32 15 50 32 Q32 49 14 32 Z" stroke={accent} />
          <circle cx="32" cy="32" r="6.5" />
          <circle cx="32" cy="32" r="2.5" fill={accent} stroke="none" />
        </g>
      )}

      {archetypeId === 'compiler' && (
        <g stroke={strokeMain} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="20" cy="20" r="3.8" stroke={accent} />
          <circle cx="44" cy="20" r="3.8" />
          <circle cx="32" cy="44" r="4.8" fill={accent} fillOpacity="0.16" stroke={accent} />
          <path d="M23 23 L30 39 M41 23 L34 39 M24 20 L40 20" />
        </g>
      )}

      {archetypeId === 'guardian' && (
        <g stroke={strokeMain} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M32 13 L47 19 V32 C47 42 40 48 32 51 C24 48 17 42 17 32 V19 Z" stroke={accent} />
          <path d="M25 32 L30 37 L40 26" />
        </g>
      )}

      {archetypeId === 'chronicler' && (
        <g stroke={strokeMain} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 17 H30 C32 17 32 19 32 21 V47 C32 45 30 44 28 44 H18 Z" />
          <path d="M46 17 H34 C32 17 32 19 32 21 V47 C32 45 34 44 36 44 H46 Z" stroke={accent} />
        </g>
      )}

      {archetypeId === 'pioneer' && (
        <g stroke={strokeMain} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="32,13 37,26 51,26 40,35 44,48 32,40 20,48 24,35 13,26 27,26" stroke={accent} />
          <circle cx="32" cy="31" r="2.8" fill={accent} stroke="none" />
        </g>
      )}
    </svg>
  );
};

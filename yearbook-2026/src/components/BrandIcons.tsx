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

import React from 'react';

export const XiaohongshuLogo: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
    <rect width="48" height="48" rx="13" fill="#FF2442" />
    <text
      x="24"
      y="29.5"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize="13.5"
      fontWeight="800"
      letterSpacing="-0.5"
      fontFamily="PingFang SC, Noto Sans SC, Microsoft YaHei, sans-serif"
    >
      小红书
    </text>
  </svg>
);

export const WeChatLogo: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
    <rect width="48" height="48" rx="13" fill="#07C160" />
    {/* Back larger bubble */}
    <path
      d="M19.8 13.5C13.6 13.5 8.6 17.6 8.6 22.8C8.6 25.7 10.2 28.3 12.8 30L11.7 33.4L15.4 31.5C16.8 31.9 18.3 32.1 19.8 32.1C20.2 32.1 20.6 32.1 21 32C20.7 31.1 20.5 30.1 20.5 29.1C20.5 24.1 25.1 20.1 30.8 20.1C31.2 20.1 31.5 20.1 31.9 20.2C30.8 16.3 25.8 13.5 19.8 13.5Z"
      fill="#FFFFFF"
    />
    <circle cx="16" cy="21" r="1.5" fill="#07C160" />
    <circle cx="23.4" cy="21" r="1.5" fill="#07C160" />
    {/* Front smaller bubble */}
    <path
      d="M31.2 21.8C26.1 21.8 22 25.1 22 29.3C22 33.4 26.1 36.7 31.2 36.7C32.4 36.7 33.6 36.5 34.7 36.1L37.8 37.7L36.9 34.9C39.1 33.5 40.4 31.5 40.4 29.3C40.4 25.1 36.3 21.8 31.2 21.8Z"
      fill="#FFFFFF"
    />
    <circle cx="28.1" cy="28.1" r="1.35" fill="#07C160" />
    <circle cx="34.2" cy="28.1" r="1.35" fill="#07C160" />
  </svg>
);

export const WeChatMomentsLogo: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
    <rect width="48" height="48" rx="13" fill="#FFFFFF" />
    <g transform="translate(24,24)">
      {/* 8-segment classic camera aperture Moments wheel */}
      <path d="M0 -15 A15 15 0 0 1 10.6 -10.6 L3.8 -3.8 A5.4 5.4 0 0 0 0 -5.4 Z" fill="#F6C428" />
      <path d="M10.6 -10.6 A15 15 0 0 1 15 0 L5.4 0 A5.4 5.4 0 0 0 3.8 -3.8 Z" fill="#F2931F" />
      <path d="M15 0 A15 15 0 0 1 10.6 10.6 L3.8 3.8 A5.4 5.4 0 0 0 5.4 0 Z" fill="#E84C3D" />
      <path d="M10.6 10.6 A15 15 0 0 1 0 15 L0 5.4 A5.4 5.4 0 0 0 3.8 3.8 Z" fill="#9B59B6" />
      <path d="M0 15 A15 15 0 0 1 -10.6 10.6 L-3.8 3.8 A5.4 5.4 0 0 0 0 5.4 Z" fill="#3B82F6" />
      <path d="M-10.6 10.6 A15 15 0 0 1 -15 0 L-5.4 0 A5.4 5.4 0 0 0 -3.8 3.8 Z" fill="#0EA5E9" />
      <path d="M-15 0 A15 15 0 0 1 -10.6 -10.6 L-3.8 -3.8 A5.4 5.4 0 0 0 -5.4 0 Z" fill="#22C55E" />
      <path d="M-10.6 -10.6 A15 15 0 0 1 0 -15 L0 -5.4 A5.4 5.4 0 0 0 -3.8 -3.8 Z" fill="#84CC16" />
      {/* Subtle white aperture blades */}
      <g stroke="#FFFFFF" strokeWidth="1.5">
        <line x1="0" y1="-5.4" x2="10.6" y2="-10.6" />
        <line x1="3.8" y1="-3.8" x2="15" y2="0" />
        <line x1="5.4" y1="0" x2="10.6" y2="10.6" />
        <line x1="3.8" y1="3.8" x2="0" y2="15" />
        <line x1="0" y1="5.4" x2="-10.6" y2="10.6" />
        <line x1="-3.8" y1="3.8" x2="-15" y2="0" />
        <line x1="-5.4" y1="0" x2="-10.6" y2="-10.6" />
        <line x1="-3.8" y1="-3.8" x2="0" y2="-15" />
      </g>
      <circle cx="0" cy="0" r="5" fill="#FFFFFF" />
    </g>
  </svg>
);

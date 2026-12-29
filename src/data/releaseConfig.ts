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

/**
 * Single Source of Truth for MindIE SD website release metadata.
 * Note: Navbar/Hero/Footer also fetch live latest version from PyPI
 * (https://pypi.org/pypi/mindiesd/json) and fall back to `version` here when offline.
 */
export const RELEASE_CONFIG = {
  /** Fallback semantic version (synced with latest PyPI release) */
  version: '3.3.2',
  /** Short major.minor label */
  shortVersion: '3.3.2',
  /** Release date (YYYY-MM-DD) */
  releaseDate: '2026-12-03',
  /** Paired stack versions from docs/zh/release_note.md */
  cannVersion: '9.2.0',
  torchNpuVersion: '26.2.0',
  mindClusterVersion: '26.2.0',
  /** Canonical site URL used for RSS feed & sitemap generation */
  siteUrl: 'https://mindie-sd.github.io/',
} as const;

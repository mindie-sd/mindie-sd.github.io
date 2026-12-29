#!/usr/bin/env node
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
 * Copies the built yearbook-2026 static bundle into dist/yearbook-2026/
 * so GitHub Pages serves it seamlessly at https://mindie-sd.github.io/yearbook-2026/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_DIST = path.join(ROOT, 'yearbook-2026', 'dist');
const TARGET_DIST = path.join(ROOT, 'dist', 'yearbook-2026');

if (!fs.existsSync(path.join(SRC_DIST, 'index.html'))) {
  console.error(`Missing built yearbook bundle at ${SRC_DIST}. Run "npm --prefix yearbook-2026 run build" first.`);
  process.exit(1);
}

fs.rmSync(TARGET_DIST, { recursive: true, force: true });
fs.cpSync(SRC_DIST, TARGET_DIST, { recursive: true });
console.log('✅ Assembled dist/yearbook-2026/ into unified site output.');

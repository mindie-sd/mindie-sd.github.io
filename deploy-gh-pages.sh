#!/usr/bin/env bash
# Copyright (c) Huawei Technologies Co., Ltd. 2026-2026. All Rights Reserved.
# MindIE-SD is licensed under Mulan PSL v2.
# You can use this software according to the terms and conditions of the Mulan PSL v2.
# You may obtain a copy of Mulan PSL v2 at:
#          http://license.coscl.org.cn/MulanPSL2
# THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
# EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
# MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
# See the Mulan PSL v2 for more details.

set -euo pipefail

# Build MindIE SD website and push static dist/ to standalone GitHub Pages repo.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_URL="${1:-https://github.com/mindie-sd/mindie-sd.github.io.git}"
STAGE="$(mktemp -d)"

cleanup() {
  rm -rf "$STAGE"
}
trap cleanup EXIT

cd "$SCRIPT_DIR"
npm run build

cp -R "$SCRIPT_DIR/dist/." "$STAGE/"
cd "$STAGE"
git init -b main >/dev/null
git add -A
git commit -m "Deploy MindIE SD website ($(date '+%Y-%m-%d %H:%M'))" >/dev/null
git remote add origin "$REPO_URL"
git push -u origin main --force

echo "Deployed successfully to $REPO_URL"

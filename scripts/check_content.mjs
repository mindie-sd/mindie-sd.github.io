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
 * MindIE SD Site Content, License & Security Quality Gate
 * Validates:
 *   1. Blog Markdown frontmatter, slugs, broken asset links & XSS/raw HTML hygiene
 *   2. Binary asset size limits & PNG ancillary metadata (EXIF/XMP/tEXt) hygiene
 *   3. Source file Mulan PSL v2 copyright headers & generic secret/private-IP hygiene
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BLOG_DIR = path.join(ROOT, 'src', 'content', 'blog');
const ASSETS_DIR = path.join(ROOT, 'public', 'assets');

const ALLOWED_CATEGORIES = new Set([
  'Release',
  'Quantization',
  'Sparse Attention',
  'Compiler',
  'Distributed',
  'Agent-Native',
  'Case Study',
  'Engineering',
]);

const REQUIRED_FIELDS = [
  'slug',
  'title',
  'titleZh',
  'date',
  'author',
  'authorRole',
  'category',
  'summary',
  'summaryZh',
];

const WARN_ASSET_BYTES = 2.5 * 1024 * 1024; // 2.5 MB
const MAX_ASSET_BYTES = 8 * 1024 * 1024; // 8 MB hard limit for images/GIFs
const MAX_VIDEO_BYTES = 16 * 1024 * 1024; // 16 MB limit for local MP4 preview assets

const FORBIDDEN_PNG_CHUNKS = new Set(['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME']);

const errors = [];
const warnings = [];

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return null;
  const [, fmBlock, body] = match;
  const meta = {};
  for (const line of fmBlock.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf(':');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (val.startsWith('[') && val.endsWith(']')) {
      meta[key] = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else if (val === 'true' || val === 'false') {
      meta[key] = val === 'true';
    } else {
      meta[key] = val.replace(/^["']|["']$/g, '');
    }
  }
  return { meta, body };
}

function stripFencedAndInlineCode(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, '')
    .replace(/~~~[\s\S]*?~~~/g, '')
    .replace(/`[^`\n]+`/g, '');
}

function checkLocalAsset(assetRef, sourceFile) {
  if (!assetRef || /^https?:\/\//i.test(assetRef)) return;
  const cleaned = assetRef.replace(/^\.\//, '').replace(/^\//, '').split('?')[0];
  const fullPath = path.join(ROOT, 'public', cleaned);
  if (!fs.existsSync(fullPath)) {
    errors.push(`[${sourceFile}] Broken local asset reference: "${assetRef}" (expected ${fullPath})`);
  }
}

function checkPngMetadata(filePath, displayName) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 8 || buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return;
  let pos = 8;
  const found = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString('latin1');
    if (FORBIDDEN_PNG_CHUNKS.has(type)) {
      found.push(type);
    }
    pos += 12 + len;
  }
  if (found.length > 0) {
    errors.push(
      `[${displayName}] PNG contains ancillary metadata chunk(s) (${found.join(', ')}). Strip EXIF/XMP/tEXt metadata before committing.`
    );
  }
}

function walkFiles(dir, predicate, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, out);
    } else if (entry.isFile() && predicate(full)) {
      out.push(full);
    }
  }
  return out;
}

// 1. Validate blog Markdown files (frontmatter, links, XSS/raw HTML hygiene)
if (!fs.existsSync(BLOG_DIR)) {
  errors.push(`Missing blog directory: ${BLOG_DIR}`);
} else {
  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .sort();

  const seenSlugs = new Set();
  const featuredPosts = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8');
    const parsed = parseFrontmatter(raw);
    if (!parsed) {
      errors.push(`[${file}] Missing YAML frontmatter block (--- ... ---).`);
      continue;
    }

    const { meta, body } = parsed;

    for (const field of REQUIRED_FIELDS) {
      if (!meta[field] || String(meta[field]).trim() === '') {
        errors.push(`[${file}] Missing required frontmatter field: "${field}".`);
      }
    }

    if (meta.slug) {
      if (!/^[a-z0-9-]+$/.test(meta.slug)) {
        errors.push(`[${file}] Invalid slug "${meta.slug}" (use lowercase kebab-case: a-z, 0-9, -).`);
      }
      if (seenSlugs.has(meta.slug)) {
        errors.push(`[${file}] Duplicate slug "${meta.slug}".`);
      }
      seenSlugs.add(meta.slug);
    }

    if (meta.date && !/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) {
      errors.push(`[${file}] Invalid date "${meta.date}" (expected YYYY-MM-DD).`);
    }

    if (meta.category && !ALLOWED_CATEGORIES.has(meta.category)) {
      errors.push(
        `[${file}] Unknown category "${meta.category}". Allowed: ${Array.from(ALLOWED_CATEGORIES).join(', ')}.`
      );
    }

    if (meta.featured === true) {
      featuredPosts.push(file);
    }

    if (meta.coverImage) {
      if (/^(javascript|vbscript|data):/i.test(String(meta.coverImage).trim())) {
        errors.push(`[${file}] Unsafe coverImage URL scheme: "${meta.coverImage}".`);
      } else {
        checkLocalAsset(meta.coverImage, file);
      }
    }

    if (meta.sourceDoc && /^(javascript|vbscript|data|http):/i.test(String(meta.sourceDoc).trim())) {
      errors.push(`[${file}] Unsafe or non-HTTPS sourceDoc URI: "${meta.sourceDoc}".`);
    }

    // Check inline Markdown image references ![alt](path)
    for (const m of body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
      checkLocalAsset(m[1].trim(), file);
    }

    // Security check on Markdown prose (outside fenced/inline code blocks)
    const prose = stripFencedAndInlineCode(body);
    if (/<(script|iframe|object|embed|svg|style|form|input)\b/i.test(prose)) {
      errors.push(`[${file}] Forbidden active HTML tag detected in blog Markdown prose.`);
    }
    if (/<[a-zA-Z][a-zA-Z0-9-]*(\s[^>]*)?>/.test(prose)) {
      errors.push(`[${file}] Raw HTML tag detected in blog Markdown prose; use pure Markdown syntax.`);
    }
    if (/\b(?:javascript|vbscript):/i.test(prose) || /\bon[a-z]{2,}\s*=/i.test(prose)) {
      errors.push(`[${file}] Forbidden script URI or inline event handler detected in blog Markdown.`);
    }
    for (const m of prose.matchAll(/\[[^\]]*\]\((http:\/\/[^)]+)\)/gi)) {
      errors.push(`[${file}] Non-HTTPS external link detected: "${m[1]}". Use https:// instead.`);
    }

    // Warn on raw LaTeX delimiters since blog renders Markdown without KaTeX
    if (/\$\$[\s\S]+?\$\$|\\frac\{|\\begin\{/.test(body)) {
      warnings.push(`[${file}] Detected raw LaTeX tokens ($$ / \\frac / \\begin); use clean Unicode/code math.`);
    }
  }

  if (featuredPosts.length > 1) {
    warnings.push(
      `Multiple posts marked featured: true (${featuredPosts.join(', ')}). Recommend keeping only 1 featured post.`
    );
  }
}

// 2. Check asset sizes & PNG metadata hygiene in public/assets/ and yearbook-2026/public/
const YEARBOOK_DIR = path.join(ROOT, 'yearbook-2026');
if (fs.existsSync(ASSETS_DIR)) {
  for (const name of fs.readdirSync(ASSETS_DIR).sort()) {
    const full = path.join(ASSETS_DIR, name);
    const stat = fs.statSync(full);
    if (!stat.isFile()) continue;
    const isVideo = /\.(mp4|webm)$/i.test(name);
    const hardLimit = isVideo ? MAX_VIDEO_BYTES : MAX_ASSET_BYTES;
    if (stat.size > hardLimit) {
      errors.push(
        `[assets/${name}] File size ${(stat.size / 1024 / 1024).toFixed(2)} MB exceeds ${(hardLimit / 1024 / 1024).toFixed(0)} MB limit. Host large videos via GitHub Releases.`
      );
    } else if (stat.size > WARN_ASSET_BYTES) {
      warnings.push(
        `[assets/${name}] Large asset (${(stat.size / 1024 / 1024).toFixed(2)} MB). Consider compressing or hosting MP4 via GitHub Releases before pushing.`
      );
    }
    if (/\.png$/i.test(name)) {
      checkPngMetadata(full, `assets/${name}`);
    }
  }
}

for (const pngFile of walkFiles(path.join(YEARBOOK_DIR, 'public'), (f) => /\.png$/i.test(f))) {
  const rel = path.relative(ROOT, pngFile);
  const stat = fs.statSync(pngFile);
  if (stat.size > MAX_ASSET_BYTES) {
    errors.push(`[${rel}] File size ${(stat.size / 1024 / 1024).toFixed(2)} MB exceeds 8 MB limit.`);
  }
  checkPngMetadata(pngFile, rel);
}

// 3. Check Mulan PSL v2 copyright headers across source & script files
const headerTargets = [
  ...walkFiles(path.join(ROOT, 'src'), (f) => /\.(ts|tsx|css)$/.test(f)),
  ...walkFiles(path.join(ROOT, 'scripts'), (f) => /\.mjs$/.test(f)),
  ...walkFiles(path.join(YEARBOOK_DIR, 'src'), (f) => /\.(ts|tsx|css)$/.test(f)),
  ...walkFiles(path.join(YEARBOOK_DIR, 'scripts'), (f) => /\.py$/.test(f)),
  path.join(ROOT, 'vite.config.ts'),
  path.join(ROOT, 'deploy-gh-pages.sh'),
  path.join(YEARBOOK_DIR, 'vite.config.ts'),
].filter((f) => fs.existsSync(f));

for (const filePath of headerTargets) {
  const rel = path.relative(ROOT, filePath);
  const head = fs.readFileSync(filePath, 'utf8').slice(0, 700);
  if (!head.includes('MindIE-SD is licensed under Mulan PSL v2.')) {
    errors.push(`[${rel}] Missing standard Mulan PSL v2 copyright header (see LICENSE).`);
  }
}

// 4. Generic secret & internal-infrastructure leak hygiene check
const scanTargets = [
  ...walkFiles(path.join(ROOT, 'src'), (f) => /\.(ts|tsx|md|css)$/.test(f)),
  ...walkFiles(path.join(ROOT, 'scripts'), (f) => /\.mjs$/.test(f)),
  ...walkFiles(path.join(YEARBOOK_DIR, 'src'), (f) => /\.(ts|tsx|css|json)$/.test(f)),
  ...walkFiles(path.join(YEARBOOK_DIR, 'scripts'), (f) => /\.py$/.test(f)),
];

const PRIVATE_KEY_RE = /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/;
const CORP_EMAIL_RE = /\b[A-Za-z0-9._%+-]+@huawei\.com\b/i;
const PRIVATE_IP_RE =
  /\b(?:10\.(?:\d{1,3}\.){2}\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})\b/;

for (const filePath of scanTargets) {
  const rel = path.relative(ROOT, filePath);
  if (rel === path.join('scripts', 'check_content.mjs')) continue;
  const content = fs.readFileSync(filePath, 'utf8');
  if (PRIVATE_KEY_RE.test(content)) {
    errors.push(`[${rel}] Detected private key block; remove credentials immediately.`);
  }
  if (CORP_EMAIL_RE.test(content)) {
    errors.push(`[${rel}] Detected internal corporate email address; remove before publishing.`);
  }
  if (PRIVATE_IP_RE.test(content)) {
    errors.push(`[${rel}] Detected RFC1918 private IP address; replace with loopback/placeholder.`);
  }
}

if (warnings.length > 0) {
  console.warn('\n⚠️  Content warnings:');
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error('\n❌ Content / security / license check failed:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `✅ Quality gate passed (${headerTargets.length} license headers, blog XSS/frontmatter, PNG metadata, asset links & sizes verified).`
);

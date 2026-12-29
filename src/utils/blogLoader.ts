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

import DOMPurify from 'dompurify';
import { Marked } from 'marked';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import cpp from 'highlight.js/lib/languages/cpp';
import plaintext from 'highlight.js/lib/languages/plaintext';

hljs.registerLanguage('python', python);
hljs.registerLanguage('py', python);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sh', bash);
hljs.registerLanguage('shell', bash);
hljs.registerLanguage('json', json);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('text', plaintext);
hljs.registerLanguage('bibtex', plaintext);

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogPost {
  slug: string;
  title: string;
  titleZh: string;
  date: string;
  author: string;
  authorRole: string;
  authorInitials: string;
  sourceDoc?: string;
  category: string;
  tags: string[];
  readTime: string;
  metricBadge: string;
  featured: boolean;
  coverImage?: string;
  summary: string;
  summaryZh: string;
  markdown: string;
  html: string;
  toc: TocItem[];
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSafeUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return undefined;
  if (trimmed.startsWith('#') || trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function slugifyHeading(text: string): string {
  return decodeHtmlEntities(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function parseFrontmatter(raw: string): { meta: Record<string, string | string[] | boolean>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: raw };
  }

  const [, fmBlock, body] = match;
  const meta: Record<string, string | string[] | boolean> = {};

  for (const line of fmBlock.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    let val = trimmed.slice(colonIdx + 1).trim();

    if (val.startsWith('[') && val.endsWith(']')) {
      meta[key] = val
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else if (val === 'true' || val === 'false') {
      meta[key] = val === 'true';
    } else {
      meta[key] = val.replace(/^["']|["']$/g, '');
    }
  }

  return { meta, body };
}

function renderMarkdownWithToc(markdown: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const usedIds = new Set<string>();

  const markedInstance = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      html({ raw }) {
        // Escape raw HTML in Markdown posts to prevent XSS injection
        return escapeHtml(raw);
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const safeHref = sanitizeSafeUrl(href);
        if (!safeHref) {
          return text;
        }
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        const isExternal = /^https?:\/\//i.test(safeHref);
        const relAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(safeHref)}"${titleAttr}${relAttr}>${text}</a>`;
      },
      image({ href, title, text }) {
        const safeHref = sanitizeSafeUrl(href);
        const altAttr = escapeHtml(text || '');
        if (!safeHref) {
          return altAttr;
        }
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img src="${escapeHtml(safeHref)}" alt="${altAttr}"${titleAttr} loading="lazy" />`;
      },
      heading({ tokens, depth }) {
        const rendered = this.parser.parseInline(tokens);
        const plain = decodeHtmlEntities(rendered.replace(/<[^>]+>/g, ''));
        let id = slugifyHeading(plain) || `section-${toc.length + 1}`;
        let counter = 2;
        while (usedIds.has(id)) {
          id = `${id}-${counter++}`;
        }
        usedIds.add(id);

        if (depth === 2 || depth === 3) {
          toc.push({ id, text: plain, level: depth });
        }

        return `<h${depth} id="${id}">${rendered}</h${depth}>\n`;
      },
      code({ text, lang }) {
        const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
        const highlighted =
          language !== 'plaintext'
            ? hljs.highlight(text, { language }).value
            : escapeHtml(text);
        const label = escapeHtml((lang || 'code').toUpperCase());
        return `<div class="msd-code-window" style="margin:1.4rem 0 1.65rem;"><div class="msd-code-header"><span>${label}</span></div><pre style="margin:0;border:none;border-radius:0;"><code class="hljs language-${language}">${highlighted}</code></pre></div>\n`;
      },
    },
  });

  const rawHtml = markedInstance.parse(markdown) as string;
  const html = DOMPurify.sanitize(rawHtml, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'textarea', 'select'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'srcdoc'],
    ADD_ATTR: ['target', 'rel', 'loading'],
  });
  return { html, toc };
}

const rawModules = import.meta.glob('../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

let cachedPosts: BlogPost[] | null = null;

export function getAllBlogPosts(): BlogPost[] {
  if (cachedPosts) return cachedPosts;

  const posts: BlogPost[] = Object.entries(rawModules)
    .filter(([path]) => {
      const filename = path.split('/').pop() || '';
      // Ignore template / draft files prefixed with underscore (e.g., _TEMPLATE.md)
      return !filename.startsWith('_');
    })
    .map(([path, raw]) => {
    const filename = path.split('/').pop() || 'post.md';
    const fallbackSlug = filename.replace(/\.md$/, '');
    const { meta, body } = parseFrontmatter(raw);
    const { html, toc } = renderMarkdownWithToc(body);

    const authorName = (meta.author as string) || 'MindIE SD Team';
    const fallbackInitials = authorName
      .split(/[\s,]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');

    return {
      slug: (meta.slug as string) || fallbackSlug,
      title: (meta.title as string) || fallbackSlug,
      titleZh: (meta.titleZh as string) || (meta.title as string) || fallbackSlug,
      date: (meta.date as string) || '2026-10-15',
      author: authorName,
      authorRole: (meta.authorRole as string) || 'MindIE SD Engineering',
      authorInitials: (meta.authorInitials as string) || fallbackInitials || 'MS',
      sourceDoc: (meta.sourceDoc as string) || undefined,
      category: (meta.category as string) || 'Engineering',
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      readTime: (meta.readTime as string) || '8 min read',
      metricBadge: (meta.metricBadge as string) || 'DEEP DIVE',
      featured: Boolean(meta.featured),
      coverImage: sanitizeSafeUrl(meta.coverImage as string | undefined),
      summary: (meta.summary as string) || '',
      summaryZh: (meta.summaryZh as string) || (meta.summary as string) || '',
      markdown: body,
      html,
      toc,
    };
  });

  posts.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.date.localeCompare(a.date);
  });

  cachedPosts = posts;
  return posts;
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return getAllBlogPosts().find((p) => p.slug === slug);
}

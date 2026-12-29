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

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import rawData from './data/yearbookData.json';
import type { Locale, Theme, YearbookDataset } from './types';
import { YearbookView } from './components/YearbookView';
import { WrappedView } from './components/WrappedView';

const dataset = rawData as unknown as YearbookDataset;
const IS_HOSTED_SUBPATH =
  typeof window !== 'undefined' && window.location.pathname.includes('/yearbook-2026');
const OFFICIAL_SITE_URL = IS_HOSTED_SUBPATH ? '../' : 'https://mindie-sd.github.io/';

interface RouteState {
  page: 'yearbook' | 'wrapped';
  handle: string | null;
}

function parseHash(): RouteState {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash.startsWith('/wrapped')) {
    const rest = hash.slice('/wrapped'.length).replace(/^\/+/, '');
    return { page: 'wrapped', handle: rest ? decodeURIComponent(rest) : null };
  }
  return { page: 'yearbook', handle: null };
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() => parseHash());
  const [locale, setLocale] = useState<Locale>('zh');
  const [theme, setTheme] = useState<Theme>('light');
  const [scrolled, setScrolled] = useState(false);

  const isWrapped = route.page === 'wrapped';
  // Bright Red & White archival postcard mode on Wrapped; Yearbook defaults to light and supports dark toggle
  const effectiveTheme: Theme = isWrapped ? 'light' : theme;

  useEffect(() => {
    document.documentElement.dataset.theme = effectiveTheme;
  }, [effectiveTheme]);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
  }, [locale]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigateWrapped = useCallback((handle?: string | null) => {
    const target = handle ? `#/wrapped/${encodeURIComponent(handle)}` : '#/wrapped';
    window.location.hash = target;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateYearbook = useCallback((anchor?: string) => {
    window.location.hash = anchor ? `#${anchor}` : '#/';
    if (!anchor) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    }
  }, []);

  return (
    <div className="app-root">
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container header-inner">
          <div className="brand-group">
            <a
              href="#/"
              className="brand-wordmark"
              onClick={(e) => {
                e.preventDefault();
                navigateYearbook();
              }}
            >
              <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true">
                <rect
                  x="1"
                  y="1"
                  width="30"
                  height="30"
                  rx="7"
                  fill={effectiveTheme === 'dark' ? '#141212' : '#FFFFFF'}
                  stroke={
                    effectiveTheme === 'dark'
                      ? 'rgba(255, 255, 255, 0.18)'
                      : 'rgba(21, 19, 18, 0.14)'
                  }
                  strokeWidth="1.2"
                />
                <path
                  d="M6.4 23.2V8.8H10l4.2 6.7 4.2-6.7H22v14.4h-3.3v-8.4l-4.5 7.1-4.5-7.1v8.4H6.4z"
                  fill={effectiveTheme === 'dark' ? '#F04449' : '#C91A21'}
                />
                <rect
                  x="23.4"
                  y="8.6"
                  width="3.2"
                  height="3.2"
                  rx="0.6"
                  fill={effectiveTheme === 'dark' ? '#F04449' : '#C91A21'}
                />
              </svg>
              <span>MindIE SD</span>
            </a>
            <span className="brand-edition mono">2026 Yearbook</span>
          </div>

          <nav className="header-nav" aria-label="Primary navigation">
            <a
              href="#highlights"
              onClick={(e) => {
                e.preventDefault();
                navigateYearbook('highlights');
              }}
            >
              {locale === 'zh' ? '年度亮点' : 'Highlights'}
            </a>
            <a
              href="#contributors"
              onClick={(e) => {
                e.preventDefault();
                navigateYearbook('contributors');
              }}
            >
              {locale === 'zh' ? '贡献者' : 'Contributors'}
            </a>
            <a
              href="#releases"
              onClick={(e) => {
                e.preventDefault();
                navigateYearbook('releases');
              }}
            >
              {locale === 'zh' ? '版本与硬件' : 'Releases'}
            </a>
            <a
              href="#/wrapped"
              className={isWrapped ? 'is-current' : ''}
              onClick={(e) => {
                e.preventDefault();
                navigateWrapped();
              }}
            >
              {locale === 'zh' ? '个人报告' : 'Wrapped'}
            </a>
          </nav>

          <div className="header-tools">
            {!isWrapped && (
              <button
                type="button"
                className="header-mobile-wrapped-btn"
                onClick={() => navigateWrapped()}
              >
                {locale === 'zh' ? '报告' : 'Wrapped'}
              </button>
            )}

            <a
              href={OFFICIAL_SITE_URL}
              {...(IS_HOSTED_SUBPATH ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
              className="header-ext-link"
            >
              <span>{locale === 'zh' ? '官网' : 'Site'}</span>
              <ArrowUpRight size={13} />
            </a>

            <button
              type="button"
              className="header-tool-btn"
              onClick={() => setLocale((l) => (l === 'zh' ? 'en' : 'zh'))}
              aria-label="Toggle language"
            >
              {locale === 'zh' ? 'EN' : '中'}
            </button>

            {!isWrapped && (
              <button
                type="button"
                className="header-tool-btn icon-only"
                aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              >
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              </button>
            )}
          </div>
        </div>
      </header>

      {isWrapped ? (
        <WrappedView
          data={dataset}
          locale={locale}
          initialHandle={route.handle}
          onSelectHandle={(h) => navigateWrapped(h)}
          onBackToYearbook={() => navigateYearbook()}
        />
      ) : (
        <YearbookView
          data={dataset}
          locale={locale}
          onOpenWrapped={(handle) => navigateWrapped(handle)}
        />
      )}
    </div>
  );
};

export default App;

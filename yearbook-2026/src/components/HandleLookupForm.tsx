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

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ContributorProfile, Locale } from '../types';
import { AvatarMonogram } from './AvatarCrest';

interface HandleLookupFormProps {
  contributors: ContributorProfile[];
  locale: Locale;
  buttonLabel: string;
  placeholder: string;
  allowEmptyAction?: () => void;
  onSelect: (handle: string) => void;
  className?: string;
}

/**
 * Prefix-matching GitCode handle autocomplete for MindIE SD 2026 Wrapped.
 * Shows zero suggestions when input is empty; as soon as the user types,
 * matches contributor handles by prefix with keyboard (Up/Down/Tab/Enter/Esc) & pointer selection.
 */
export const HandleLookupForm: React.FC<HandleLookupFormProps> = ({
  contributors,
  locale,
  buttonLabel,
  placeholder,
  allowEmptyAction,
  onSelect,
  className = '',
}) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const wrapRef = useRef<HTMLFormElement | null>(null);

  const cleanedQuery = query.trim().replace(/^@/, '');
  const lowerQuery = cleanedQuery.toLowerCase();

  const candidates = useMemo(
    () => contributors.filter((c) => !c.isBot),
    [contributors]
  );

  const suggestions = useMemo(() => {
    if (!lowerQuery) return [];
    return candidates
      .filter((c) => {
        const h = c.handle.toLowerCase();
        const login = (c.gitcodeLogin || '').toLowerCase();
        return h.startsWith(lowerQuery) || (login && login.startsWith(lowerQuery));
      })
      .sort((a, b) => {
        const aExact = a.handle.toLowerCase() === lowerQuery ? 1 : 0;
        const bExact = b.handle.toLowerCase() === lowerQuery ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        return (b.commits2026 || b.commitsAllTime) - (a.commits2026 || a.commitsAllTime);
      })
      .slice(0, 6);
  }, [candidates, lowerQuery]);

  useEffect(() => {
    setActiveIdx(0);
  }, [lowerQuery]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const chooseHandle = (handle: string) => {
    setQuery(handle);
    setOpen(false);
    setErrorMsg('');
    onSelect(handle);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanedQuery) {
      if (allowEmptyAction) allowEmptyAction();
      return;
    }

    const exact = candidates.find(
      (c) =>
        c.handle.toLowerCase() === lowerQuery ||
        (c.gitcodeLogin && c.gitcodeLogin.toLowerCase() === lowerQuery)
    );
    if (exact) {
      chooseHandle(exact.handle);
      return;
    }

    if (suggestions.length > 0) {
      const picked = suggestions[Math.min(activeIdx, suggestions.length - 1)];
      chooseHandle(picked.handle);
      return;
    }

    setErrorMsg(
      locale === 'zh'
        ? `未在 2026 主干提交中找到以「${cleanedQuery}」开头的 GitCode 用户名。`
        : `No 2026 mainline contributor handle starts with "${cleanedQuery}".`
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((idx) => (idx + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((idx) => (idx - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const picked = suggestions[Math.min(activeIdx, suggestions.length - 1)];
      if (picked) {
        setQuery(picked.handle);
        setErrorMsg('');
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const renderHighlightedHandle = (handle: string) => {
    if (!lowerQuery || !handle.toLowerCase().startsWith(lowerQuery)) {
      return <span>@{handle}</span>;
    }
    const head = handle.slice(0, cleanedQuery.length);
    const tail = handle.slice(cleanedQuery.length);
    return (
      <span>
        @<mark className="ac-match">{head}</mark>
        {tail}
      </span>
    );
  };

  const showMenu = open && suggestions.length > 0;

  return (
    <form ref={wrapRef} className={`handle-lookup-form ${className}`} onSubmit={handleSubmit}>
      <div className="lookup-input-row">
        <div className="lookup-field-wrap">
          <span className="lookup-at mono" aria-hidden="true">@</span>
          <input
            type="text"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              if (errorMsg) setErrorMsg('');
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoComplete="off"
            role="combobox"
            aria-expanded={showMenu}
            aria-autocomplete="list"
            aria-label="GitCode handle"
          />
        </div>
        <button type="submit" className="btn-crimson btn-compact">
          <span>{buttonLabel}</span>
          <ArrowRight size={15} />
        </button>
      </div>

      {showMenu && (
        <ul className="ac-dropdown" role="listbox" aria-label="Matching GitCode handles">
          {suggestions.map((c, idx) => (
            <li
              key={c.handle}
              role="option"
              aria-selected={idx === activeIdx}
              className={`ac-item ${idx === activeIdx ? 'is-active' : ''}`}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseDown={(e) => {
                e.preventDefault();
                chooseHandle(c.handle);
              }}
            >
              <AvatarMonogram handle={c.handle} avatarUrl={c.avatarUrl} size={24} />
              <span className="ac-handle">{renderHighlightedHandle(c.handle)}</span>
              <span className="ac-module">
                {locale === 'zh' ? c.primaryModuleZh : c.primaryModuleEn}
              </span>
            </li>
          ))}
        </ul>
      )}

      {errorMsg && (
        <p className="lookup-error" role="alert">
          {errorMsg}
        </p>
      )}
    </form>
  );
};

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
import type { ArchetypeMeta, AspectMode, ContributorProfile, Locale } from '../types';
import { formatCompact, formatNumber } from '../i18n';
import { ArchetypeEmblem, AvatarMonogram } from './AvatarCrest';

export type CardExportLayout = AspectMode | 'xiaohongshu';

interface CollectorCardSurfaceProps {
  profile: ContributorProfile;
  archetype: ArchetypeMeta;
  locale: Locale;
  layout?: CardExportLayout;
  hideRank?: boolean;
  hideLines?: boolean;
  interactiveLinks?: boolean;
  forExport?: boolean;
}

/**
 * Bright Red & White Physical Souvenir Postcard / Annual Certificate.
 * Bold Ascend Crimson header ribbon + crisp white archival cotton body,
 * 100% WYSIWYG parity between 3D screen card, ShareSheet preview, and PNG export.
 */
export const CollectorCardSurface = React.forwardRef<HTMLDivElement, CollectorCardSurfaceProps>(
  (
    {
      profile,
      archetype,
      locale,
      layout = 'landscape',
      hideRank = false,
      hideLines = false,
      interactiveLinks = false,
      forExport = false,
    },
    ref
  ) => {
    const commitsCount = profile.commits2026 || profile.commitsAllTime;
    const profileGitCodeUrl =
      profile.gitcodeUrl || `https://gitcode.com/${encodeURIComponent(profile.handle)}`;
    const isNarrow = layout === 'portrait' || layout === 'xiaohongshu';
    const isTwoColKpi = isNarrow || layout === 'square';

    const subtitleText =
      !hideRank && profile.topPercent
        ? locale === 'zh'
          ? `${archetype.titleZh} · 年度前 ${profile.topPercent}%`
          : `${archetype.titleEn} · Top ${profile.topPercent}%`
        : locale === 'zh'
          ? archetype.titleZh
          : archetype.titleEn;

    const innerContent = (
      <div className={`summary-poster layout-${layout}`}>
        {/* Bold Ascend Crimson Postcard Masthead */}
        <div className="poster-crimson-band">
          <span className="poster-brand-mark">
            <svg width="20" height="20" viewBox="0 0 32 32" aria-hidden="true">
              <rect x="1" y="1" width="30" height="30" rx="7" fill="#FFFFFF" />
              <path
                d="M6.4 23.2V8.8H10l4.2 6.7 4.2-6.7H22v14.4h-3.3v-8.4l-4.5 7.1-4.5-7.1v8.4H6.4z"
                fill="#C91A21"
              />
              <rect x="23.4" y="8.6" width="3.2" height="3.2" rx="0.6" fill="#C91A21" />
            </svg>
            <strong>MindIE SD</strong>
            <span className="poster-brand-sep">·</span>
            <span>2026 YEARBOOK</span>
          </span>
          <span className="poster-repo-tag">Ascend/MindIE-SD</span>
        </div>

        <div className="poster-body">
          <div className="poster-head">
            <div className="poster-identity">
              {interactiveLinks ? (
                <a
                  href={profileGitCodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="poster-avatar-link"
                >
                  <AvatarMonogram
                    handle={profile.handle}
                    avatarUrl={profile.avatarUrl}
                    size={isNarrow ? 44 : 52}
                  />
                </a>
              ) : (
                <AvatarMonogram
                  handle={profile.handle}
                  avatarUrl={profile.avatarUrl}
                  size={isNarrow ? 44 : 52}
                />
              )}
              <div className="poster-identity-text">
                <h2 className="poster-handle">
                  {interactiveLinks ? (
                    <a
                      href={profileGitCodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wrapped-handle-link"
                    >
                      @{profile.handle}
                    </a>
                  ) : (
                    <span>@{profile.handle}</span>
                  )}
                </h2>
                <p className="poster-sub tabular">{subtitleText}</p>
              </div>
            </div>
            <ArchetypeEmblem archetypeId={archetype.id} size={isNarrow ? 40 : 48} />
          </div>

          <div className={`poster-kpis tabular ${isTwoColKpi ? 'cols-2' : 'cols-4'}`}>
            <div className="poster-kpi">
              <span>{locale === 'zh' ? '2026 提交' : 'Commits'}</span>
              <strong className="is-crimson">{formatNumber(commitsCount, locale)}</strong>
            </div>
            <div className="poster-kpi">
              <span>{locale === 'zh' ? '活跃月份' : 'Months'}</span>
              <strong>{profile.activeMonths} / 12</strong>
            </div>
            <div className="poster-kpi">
              <span>{locale === 'zh' ? '参与版本' : 'Releases'}</span>
              <strong>{profile.releasesShipped.length}</strong>
            </div>
            <div className="poster-kpi">
              <span>
                {hideLines
                  ? locale === 'zh'
                    ? '触达文件'
                    : 'Files'
                  : locale === 'zh'
                    ? '代码变动'
                    : 'Lines'}
              </span>
              <strong>
                {hideLines
                  ? `${profile.filesTouched}${locale === 'zh' ? ' 个' : ''}`
                  : `+${formatCompact(profile.added)} / −${formatCompact(profile.deleted)}`}
              </strong>
            </div>
          </div>

          <div className={`poster-columns ${isNarrow ? 'cols-1' : 'cols-2'}`}>
            <div>
              <h3 className="poster-col-title">
                {locale === 'zh' ? '核心深耕模块' : 'Top modules'}
              </h3>
              <ul className="poster-list">
                {profile.topModules.slice(0, 4).map((m) => (
                  <li key={m.id}>
                    <span className="poster-row-label">{locale === 'zh' ? m.nameZh : m.nameEn}</span>
                    <span className="poster-row-val tabular">{m.count}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="poster-col-title">
                {locale === 'zh' ? '核心协作伙伴' : 'Closest co-builders'}
              </h3>
              <ul className="poster-list">
                {profile.coBuilders.slice(0, 4).map((cb) => (
                  <li key={cb.handle}>
                    {interactiveLinks ? (
                      <a
                        href={cb.gitcodeUrl || `https://gitcode.com/${encodeURIComponent(cb.handle)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="poster-peer-link"
                      >
                        <AvatarMonogram handle={cb.handle} avatarUrl={cb.avatarUrl} size={22} />
                        <span>@{cb.handle}</span>
                      </a>
                    ) : (
                      <span className="poster-peer-link">
                        <AvatarMonogram handle={cb.handle} avatarUrl={cb.avatarUrl} size={22} />
                        <span>@{cb.handle}</span>
                      </span>
                    )}
                    <span className="poster-row-val tabular">
                      {cb.sharedFiles > 0
                        ? locale === 'zh'
                          ? `${cb.sharedFiles} 文件`
                          : `${cb.sharedFiles} ${cb.sharedFiles === 1 ? 'file' : 'files'}`
                        : `${cb.commits}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="poster-footer-stamp">
            <span>#MindIESDWrapped2026</span>
            <span>ASCEND OPEN SOURCE</span>
          </div>
        </div>
      </div>
    );

    if (!forExport) {
      return innerContent;
    }

    return (
      <div ref={ref} className={`collector-export-frame export-layout-${layout}`}>
        <div className="collector-export-inner">{innerContent}</div>
      </div>
    );
  }
);

CollectorCardSurface.displayName = 'CollectorCardSurface';

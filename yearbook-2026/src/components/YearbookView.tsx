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

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
  X,
} from 'lucide-react';
import type { ContributorProfile, Locale, YearbookDataset } from '../types';
import { HARDWARE_HIGHLIGHTS, formatCompact, formatNumber } from '../i18n';
import { AvatarMonogram } from './AvatarCrest';
import { HandleLookupForm } from './HandleLookupForm';
import { AnimatedNumber } from './WrappedMotion';
import { ComponentGrowthChart, MonthlyTrajectoryChart } from './Charts';

interface YearbookViewProps {
  data: YearbookDataset;
  locale: Locale;
  onOpenWrapped: (handle?: string) => void;
}

export const YearbookView: React.FC<YearbookViewProps> = ({ data, locale, onOpenWrapped }) => {
  const humanContributors = useMemo(
    () => data.contributors.filter((c) => !c.isBot && c.commits2026 > 0),
    [data.contributors]
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [openHwId, setOpenHwId] = useState<string>('ascend950');
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  const filteredContributors = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return humanContributors;
    return humanContributors.filter(
      (c) =>
        c.handle.toLowerCase().includes(q) ||
        c.primaryModuleZh.toLowerCase().includes(q) ||
        c.primaryModuleEn.toLowerCase().includes(q)
    );
  }, [humanContributors, searchTerm]);

  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(filteredContributors.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const currentSlice = filteredContributors.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize
  );

  useEffect(() => {
    setPage(0);
  }, [searchTerm]);

  const facepileContributors = useMemo(
    () => humanContributors.filter((c) => Boolean(c.avatarUrl)).slice(0, 10),
    [humanContributors]
  );

  const scrollToHighlights = () => {
    const el = document.getElementById('highlights');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="yearbook-main">
      {/* EDITORIAL PRINTMAKING COVER HERO (ALIGNED TO CONTAINER MARGINS) */}
      <section className="yb-cover" id="top">
        <div className="container yb-cover-inner">
          <div className="yb-cover-copy">
            <div className="edition-kicker mono">
              <span className="edition-dot" aria-hidden="true" />
              <span>
                {data.meta.repo} · {data.meta.windowStart} — {data.meta.windowEnd}
              </span>
            </div>

            <h1 className="yb-cover-title">
              {locale === 'zh' ? (
                <>
                  MindIE SD
                  <br />
                  <span className="cover-year-accent">2026</span> 年度贡献年鉴
                </>
              ) : (
                <>
                  <em>2026 Yearbook</em>
                  <br />
                  MindIE SD
                </>
              )}
            </h1>

            <p className="yb-cover-lead">
              {locale === 'zh'
                ? `${data.summary.humanContributors2026} 位开发者、${data.summary.commits2026} 次主干提交与 ${data.summary.releases2026} 次正式版本，记录多模态扩散推理在昇腾 NPU 上共同演进的一年。`
                : `A year of open multimodal diffusion inference on Ascend NPUs—built by ${data.summary.humanContributors2026} contributors across ${data.summary.commits2026} commits and ${data.summary.releases2026} releases.`}
            </p>

            <div className="yb-cover-actions">
              <button type="button" className="btn-crimson" onClick={() => onOpenWrapped()}>
                <span>{locale === 'zh' ? '查看个人年度报告' : 'Get your 2026 Wrapped'}</span>
                <ArrowRight size={16} />
              </button>
              <button type="button" className="btn-outline" onClick={scrollToHighlights}>
                <span>{locale === 'zh' ? '阅读年鉴全文' : 'Read the yearbook'}</span>
                <ArrowDown size={15} />
              </button>
            </div>
          </div>

          <div className="yb-cover-artwork" aria-hidden="true">
            <img
              src="./art/cover-editorial-light.png"
              alt=""
              className="yb-cover-artwork-img is-light"
            />
            <img
              src="./art/cover-editorial-dark.png"
              alt=""
              className="yb-cover-artwork-img is-dark"
            />
          </div>
        </div>
      </section>

      {/* SOFT BLUSH-CRIMSON CREDITS CALLOUT BAND (MIRRORING VLLM CREDITS STRIP) */}
      <div className="credits-band">
        <div className="container credits-inner">
          <div className="credits-left">
            <div className="avatar-facepile" aria-hidden="true">
              {facepileContributors.map((c) => (
                <AvatarMonogram
                  key={c.handle}
                  handle={c.handle}
                  avatarUrl={c.avatarUrl}
                  size={28}
                  className="facepile-item"
                />
              ))}
            </div>
            <p className="credits-copy">
              {locale === 'zh'
                ? `数据直接提取自 Ascend/MindIE-SD 主干提交历史（${data.meta.windowStart} 至 ${data.meta.windowEnd}），致敬每一位代码、算子与文档共建者。`
                : `Compiled directly from Ascend/MindIE-SD mainline history (${data.meta.windowStart} to ${data.meta.windowEnd}), thanking every builder.`}
            </p>
          </div>
          <button type="button" className="crimson-text-link" onClick={() => setCreditsOpen(true)}>
            <span>
              {locale === 'zh'
                ? `全部 ${data.summary.humanContributors2026} 位贡献者`
                : `All ${data.summary.humanContributors2026} contributors`}
            </span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* SECTION 01 — HIGHLIGHTS & MODULE GROWTH */}
      <section className="yb-section" id="highlights">
        <div className="container">
          <div className="section-intro">
            <div className="section-kicker mono">
              {locale === 'zh' ? '01 — 年度亮点' : '01 — HIGHLIGHTS'}
            </div>
            <h2 className="section-heading">
              {locale === 'zh' ? '2026 核心工程指标与模块增长' : 'Project highlights'}
            </h2>
            <p className="section-desc">
              {locale === 'zh'
                ? `从年初 v2.3.0 架构解耦到年中全面落地低比特量化、Ascend 950 硬件适配与 ACLGraph 编译图下发，下半年研发提交节奏提速 ${data.summary.h2GrowthFactor} 倍。`
                : `From architectural decoupling in v2.3.0 to low-bit quantization, Ascend 950 enablement, and ACLGraph capture, H2 engineering velocity accelerated ${data.summary.h2GrowthFactor}x.`}
            </p>
          </div>

          <div className="kpi-grid">
            <article className="kpi-card">
              <div className="kpi-value tabular">
                <AnimatedNumber
                  value={data.summary.commits2026}
                  duration={800}
                  format={(n) => formatNumber(n, locale)}
                />
              </div>
              <div className="kpi-label">
                {locale === 'zh' ? '2026 主干提交' : 'Mainline commits'}
              </div>
              <p className="kpi-detail tabular">
                {locale === 'zh'
                  ? `下半年 ${data.summary.h2Commits} 次，较上半年增长 ${data.summary.h2GrowthFactor}×`
                  : `${data.summary.h2Commits} in H2 (${data.summary.h2GrowthFactor}× over H1)`}
              </p>
            </article>

            <article className="kpi-card">
              <div className="kpi-value tabular">
                <AnimatedNumber value={data.summary.humanContributors2026} duration={750} />
              </div>
              <div className="kpi-label">
                {locale === 'zh' ? '年度活跃开发者' : 'Active contributors'}
              </div>
              <p className="kpi-detail tabular">
                {locale === 'zh'
                  ? `新增 ${data.summary.firstTimeContributors2026} 位，持续贡献 ${data.summary.repeatContributors2026} 位`
                  : `${data.summary.firstTimeContributors2026} first-time, ${data.summary.repeatContributors2026} repeat builders`}
              </p>
            </article>

            <article className="kpi-card">
              <div className="kpi-value tabular">
                <AnimatedNumber value={data.summary.releases2026} duration={650} />
              </div>
              <div className="kpi-label">
                {locale === 'zh' ? '正式与维护版本' : 'Stable releases'}
              </div>
              <p className="kpi-detail mono">
                {data.releases.length >= 2
                  ? `${data.releases[0].tag.replace('_release', '')} → … → ${data.releases[data.releases.length - 1].tag}`
                  : data.releases.map((r) => r.tag).join(' · ')}
              </p>
            </article>

            <article className="kpi-card">
              <div className="kpi-value tabular">
                <AnimatedNumber
                  value={data.summary.linesAdded2026}
                  duration={850}
                  prefix="+"
                  format={(n) => formatCompact(n)}
                />
              </div>
              <div className="kpi-label">
                {locale === 'zh' ? '年度新增代码与文档行' : 'Lines added in 2026'}
              </div>
              <p className="kpi-detail tabular">
                {locale === 'zh'
                  ? `同步精简 −${formatCompact(data.summary.linesDeleted2026)} 行`
                  : `With −${formatCompact(data.summary.linesDeleted2026)} lines refined`}
              </p>
            </article>
          </div>

          <ComponentGrowthChart items={data.componentGrowth} locale={locale} />
        </div>
      </section>

      {/* SECTION 02 — CONTRIBUTORS & MONTHLY TRAJECTORY */}
      <section className="yb-section yb-section-tinted" id="contributors">
        <div className="container">
          <div className="section-intro">
            <div className="section-kicker mono">
              {locale === 'zh' ? '02 — 社区贡献者' : '02 — CONTRIBUTORS'}
            </div>
            <h2 className="section-heading">
              {locale === 'zh' ? '谁在 2026 共同构建了 MindIE SD' : 'Who built MindIE SD in 2026'}
            </h2>
            <p className="section-desc">
              {locale === 'zh'
                ? `全年共 ${data.summary.humanContributors2026} 位开发者向主干合入代码，覆盖 AscendC/Triton 算子、量化与稀疏、图编译及双语文档。`
                : `${data.summary.humanContributors2026} developers landed mainline commits spanning AscendC/Triton kernels, quantization, compilation, and docs.`}
            </p>
          </div>

          <MonthlyTrajectoryChart monthly={data.monthly} locale={locale} />

          {/* CONTRIBUTOR DIRECTORY */}
          <div className="editorial-card directory-card">
            <div className="panel-head">
              <div>
                <h3 className="panel-title">
                  {locale === 'zh' ? '贡献者名录' : 'Contributor spotlight'}
                </h3>
                <p className="panel-sub">
                  {locale === 'zh'
                    ? '点击头像或用户名直达 GitCode 公开主页；个人年度报告请在「个人报告」页输入本人 ID 查看。'
                    : 'Click any handle to visit their public GitCode profile. Enter your own ID on the Wrapped page for your personal card.'}
                </p>
              </div>

              <label className="search-field">
                <Search size={14} aria-hidden="true" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={locale === 'zh' ? '搜索开发者 ID 或模块...' : 'Filter handle or module...'}
                />
              </label>
            </div>

            <div className="directory-grid">
              {currentSlice.map((c: ContributorProfile) => {
                const profileHref =
                  c.gitcodeUrl || `https://gitcode.com/${encodeURIComponent(c.handle)}`;
                return (
                  <a
                    key={c.handle}
                    href={profileHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contributor-row"
                    title={
                      locale === 'zh'
                        ? `访问 @${c.handle} 的 GitCode 主页`
                        : `Visit @${c.handle} on GitCode`
                    }
                  >
                    <span className="contributor-rank mono">#{c.rank}</span>
                    <AvatarMonogram handle={c.handle} avatarUrl={c.avatarUrl} size={38} />
                    <div className="contributor-info">
                      <span className="contributor-handle">
                        @{c.handle}
                        <ArrowUpRight size={13} className="ext-arrow" aria-hidden="true" />
                      </span>
                      <span className="contributor-module">
                        {locale === 'zh' ? c.primaryModuleZh : c.primaryModuleEn}
                      </span>
                    </div>
                    <div className="contributor-commits mono">
                      <strong>{c.commits2026}</strong>
                      <span>{locale === 'zh' ? '次' : c.commits2026 === 1 ? 'commit' : 'commits'}</span>
                    </div>
                  </a>
                );
              })}

              {currentSlice.length === 0 && (
                <p className="empty-hint">
                  {locale === 'zh' ? '没有匹配的贡献者。' : 'No matching contributors.'}
                </p>
              )}
            </div>

            <div className="pager-bar">
              <span className="pager-info tabular">
                {locale === 'zh'
                  ? `第 ${safePage + 1} / ${pageCount} 页 · 共 ${filteredContributors.length} 位`
                  : `Page ${safePage + 1} of ${pageCount} · ${filteredContributors.length} contributors`}
              </span>
              <div className="pager-actions">
                <button
                  type="button"
                  className="crimson-text-link"
                  onClick={() => setCreditsOpen(true)}
                >
                  {locale === 'zh' ? '查看全部名录' : 'View full roster'}
                </button>
                <div className="pager-controls">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={locale === 'zh' ? '上一页' : 'Previous page'}
                    disabled={pageCount <= 1}
                    onClick={() => setPage((p) => (p - 1 + pageCount) % pageCount)}
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={locale === 'zh' ? '下一页' : 'Next page'}
                    disabled={pageCount <= 1}
                    onClick={() => setPage((p) => (p + 1) % pageCount)}
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03 — RELEASES & ASCEND HARDWARE */}
      <section className="yb-section" id="releases">
        <div className="container">
          <div className="section-intro">
            <div className="section-kicker mono">
              {locale === 'zh' ? '03 — 版本与硬件演进' : '03 — RELEASES & HARDWARE'}
            </div>
            <h2 className="section-heading">
              {locale === 'zh'
                ? `${data.summary.releases2026} 次版本交付与昇腾技术栈突破`
                : `${data.summary.releases2026} releases and Ascend hardware milestones`}
            </h2>
            <p className="section-desc">
              {locale === 'zh'
                ? '涵盖 Ascend 950、Atlas 800I A3 与 A2 平台演进，从底层融合内核到多 Torch 统一打包。'
                : 'Spanning Ascend 950, Atlas 800I A3, and A2—from custom AscendC/Triton kernels to multi-Torch wheels.'}
            </p>
          </div>

          <div className="releases-grid">
            {data.releases.map((rel) => (
              <article key={rel.tag} className="release-card">
                <div className="release-meta">
                  <span className="release-tag mono">{rel.tag}</span>
                  <span className="release-date mono">{rel.date}</span>
                </div>
                <h3 className="release-title">
                  {locale === 'zh' ? rel.titleZh : rel.titleEn}
                </h3>
                <p className="release-summary">
                  {locale === 'zh' ? rel.summaryZh : rel.summaryEn}
                </p>
              </article>
            ))}
          </div>

          <div className="hardware-block">
            <h3 className="sub-section-title">
              {locale === 'zh' ? '昇腾硬件与核心技术栈' : 'Ascend hardware and stack highlights'}
            </h3>
            <div className="accordion-list">
              {HARDWARE_HIGHLIGHTS.map((hw) => {
                const isOpen = openHwId === hw.id;
                return (
                  <div key={hw.id} className={`accordion-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="accordion-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenHwId(isOpen ? '' : hw.id)}
                    >
                      <div className="accordion-title-group">
                        <span className="accordion-title">
                          {locale === 'zh' ? hw.titleZh : hw.titleEn}
                        </span>
                        <span className="accordion-metric mono">
                          {locale === 'zh' ? hw.metricZh : hw.metricEn}
                        </span>
                      </div>
                      <ChevronDown size={17} className="accordion-chevron" />
                    </button>
                    {isOpen && (
                      <ul className="accordion-body">
                        {(locale === 'zh' ? hw.pointsZh : hw.pointsEn).map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* WRAPPED POSTCARD CALLOUT BAND */}
      <section className="yb-section yb-section-tinted">
        <div className="container">
          <div className="wrapped-callout-card">
            <div className="wrapped-callout-top mono">
              <span>MINDIE SD · 2026 WRAPPED</span>
              <span>POSTCARD EDITION</span>
            </div>
            <div className="wrapped-callout-body">
              <div className="wrapped-callout-copy">
                <h2 className="wrapped-callout-title">
                  {locale === 'zh' ? '生成你的 2026 个人年度纪念卡' : 'Generate your 2026 contributor postcard'}
                </h2>
                <p className="wrapped-callout-sub">
                  {locale === 'zh'
                    ? '输入本人 GitCode 用户名，回顾全年提交轨迹、核心深耕模块与并肩伙伴，一键导出红白实体感纪念卡分享。'
                    : 'Enter your GitCode handle to review your yearly cadence, top modules, and co-builders, and save your red-and-white collector card.'}
                </p>
              </div>

              <HandleLookupForm
                contributors={data.contributors}
                locale={locale}
                placeholder={locale === 'zh' ? '输入 GitCode 用户名' : 'Your GitCode handle'}
                buttonLabel={locale === 'zh' ? '查看报告' : 'Open'}
                allowEmptyAction={() => onOpenWrapped()}
                onSelect={(handle) => onOpenWrapped(handle)}
                className="inline-lookup-form"
              />
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL FOOTER */}
      <footer className="yb-footer">
        <div className="container footer-inner">
          <p className="footer-thanks">
            {locale === 'zh'
              ? '感谢每一位在 2026 年提交代码、定位缺陷、压测算子与打磨文档的开发者。'
              : 'To everyone who landed a commit, hunted down a kernel bug, benchmarked a model, or polished a line of docs—thank you.'}
          </p>

          <div className="method-box">
            <button
              type="button"
              className="method-toggle"
              aria-expanded={methodologyOpen}
              onClick={() => setMethodologyOpen((v) => !v)}
            >
              <span>{locale === 'zh' ? '统计口径与隐私说明' : 'Methodology and privacy'}</span>
              <ChevronDown size={15} className={methodologyOpen ? 'rotated' : ''} />
            </button>

            {methodologyOpen && (
              <div className="method-panel">
                <p>
                  {locale === 'zh'
                    ? `数据源：${data.meta.repo}（${data.meta.branch} 分支），窗口 ${data.meta.windowStart} 至 ${data.meta.windowEnd}，共 ${data.summary.commits2026} 次提交（仓库累计 ${data.summary.commitsAllTime} 次）。`
                    : `Source: ${data.meta.repo} (${data.meta.branch}), ${data.meta.windowStart} through ${data.meta.windowEnd} (${data.summary.commits2026} commits in 2026; ${data.summary.commitsAllTime} all-time).`}
                </p>
                <p>
                  {locale === 'zh'
                    ? `自动化账号（${data.meta.botHandles.join(', ')}）不计入个人统计；所有头像与链接均指向 GitCode 公开主页，个人年度报告仅支持输入本人 ID 查询。`
                    : `Automation accounts (${data.meta.botHandles.join(', ')}) are excluded from individual rankings. All avatars link to public GitCode profiles; personal Wrapped requires entering your own handle.`}
                </p>
              </div>
            )}
          </div>

          <div className="footer-bottom">
            <span className="mono">© 2026 MindIE SD · Ascend Open Source · Mulan PSL v2</span>
            <div className="footer-links">
              <a href="https://mindie-sd.github.io/" target="_blank" rel="noopener noreferrer">
                {locale === 'zh' ? '官方网站' : 'Website'}
              </a>
              <a
                href="https://gitcode.com/Ascend/MindIE-SD"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitCode
              </a>
              <a href="#top" className="footer-top-link">
                <span>{locale === 'zh' ? '回到顶部' : 'Back to top'}</span>
                <ArrowUp size={13} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* FULL CREDITS MODAL */}
      {creditsOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Full contributor directory"
          onClick={() => setCreditsOpen(false)}
        >
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div className="modal-title-row">
                <Users size={16} />
                <h3>
                  {locale === 'zh'
                    ? `2026 全部 ${humanContributors.length} 位贡献者`
                    : `All ${humanContributors.length} contributors in 2026`}
                </h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setCreditsOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-roster">
              {humanContributors.map((c) => (
                <a
                  key={c.handle}
                  href={c.gitcodeUrl || `https://gitcode.com/${encodeURIComponent(c.handle)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="roster-item"
                >
                  <AvatarMonogram handle={c.handle} avatarUrl={c.avatarUrl} size={24} />
                  <span className="roster-handle">@{c.handle}</span>
                  <span className="roster-count mono">{c.commits2026}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

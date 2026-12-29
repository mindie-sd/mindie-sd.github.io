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

import React, { useState } from 'react';
import type { ComponentGrowthItem, Locale, MonthlyStat } from '../types';
import { WEEKDAYS_EN, WEEKDAYS_ZH } from '../i18n';

export const ComponentGrowthChart: React.FC<{
  items: ComponentGrowthItem[];
  locale: Locale;
}> = ({ items, locale }) => {
  const [measure, setMeasure] = useState<'commits' | 'authors'>('commits');
  const [showAll, setShowAll] = useState(false);

  const visible = showAll ? items : items.slice(0, 5);
  const maxVal = Math.max(
    ...items.map((item) =>
      measure === 'commits'
        ? Math.max(item.h1Commits, item.h2Commits)
        : Math.max(item.h1Authors, item.h2Authors)
    ),
    10
  );

  return (
    <div className="chart-panel">
      <div className="panel-head">
        <div>
          <h3 className="panel-title">
            {locale === 'zh' ? '核心模块上下半年增长对比' : 'Module growth: H1 vs H2 2026'}
          </h3>
          <p className="panel-sub">
            {locale === 'zh'
              ? '对比 2026 上半年（1–6 月）与下半年（7–12 月）各模块的活跃变化。'
              : 'Comparing H1 (Jan–Jun) against H2 (Jul–Dec) activity across core MindIE SD modules.'}
          </p>
        </div>
        <div className="segmented" role="tablist" aria-label={locale === 'zh' ? '指标切换' : 'Metric toggle'}>
          <button
            type="button"
            role="tab"
            aria-selected={measure === 'commits'}
            className={`seg-opt ${measure === 'commits' ? 'active' : ''}`}
            onClick={() => setMeasure('commits')}
          >
            {locale === 'zh' ? '提交次数' : 'Commits'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={measure === 'authors'}
            className={`seg-opt ${measure === 'authors' ? 'active' : ''}`}
            onClick={() => setMeasure('authors')}
          >
            {locale === 'zh' ? '贡献人数' : 'Authors'}
          </button>
        </div>
      </div>

      <div className="legend-row">
        <span className="legend-item">
          <span className="dot dot-h1" />
          {locale === 'zh' ? '2026 H1（1–6 月）' : '2026 H1 (Jan–Jun)'}
        </span>
        <span className="legend-item">
          <span className="dot dot-h2" />
          {locale === 'zh' ? '2026 H2（7–12 月）' : '2026 H2 (Jul–Dec)'}
        </span>
      </div>

      <div className="dumbbell-list">
        {visible.map((item) => {
          const v1 = measure === 'commits' ? item.h1Commits : item.h1Authors;
          const v2 = measure === 'commits' ? item.h2Commits : item.h2Authors;
          const ratio = measure === 'commits' ? item.commitRatio : item.authorRatio;
          const p1 = (v1 / maxVal) * 100;
          const p2 = (v2 / maxVal) * 100;
          const left = Math.min(p1, p2);
          const span = Math.max(Math.abs(p2 - p1), 1.5);

          return (
            <div key={item.id} className="dumbbell-row">
              <div className="dumbbell-label">
                <span className="dumbbell-name">{locale === 'zh' ? item.nameZh : item.nameEn}</span>
                <span className="dumbbell-nums mono tabular">
                  {v1} → {v2}
                </span>
              </div>
              <div className="dumbbell-track-wrap">
                <div className="dumbbell-track">
                  <div
                    className="dumbbell-bar"
                    style={{ left: `${left}%`, width: `${span}%` }}
                  />
                  <span
                    className="dumbbell-dot dot-h1"
                    style={{ left: `${p1}%` }}
                    title={`H1: ${v1}`}
                  />
                  <span
                    className="dumbbell-dot dot-h2"
                    style={{ left: `${p2}%` }}
                    title={`H2: ${v2}`}
                  />
                </div>
                <span className="dumbbell-ratio mono tabular">{ratio.toFixed(1)}×</span>
              </div>
            </div>
          );
        })}
      </div>

      {items.length > 5 && (
        <div className="panel-footer-action">
          <button
            type="button"
            className="text-link-btn"
            onClick={() => setShowAll((prev) => !prev)}
          >
            {showAll
              ? locale === 'zh'
                ? '收起其余模块'
                : 'Show top 5 modules'
              : locale === 'zh'
                ? `展开全部 ${items.length} 个模块`
                : `Show all ${items.length} modules`}
          </button>
        </div>
      )}
    </div>
  );
};

export const MonthlyTrajectoryChart: React.FC<{
  monthly: MonthlyStat[];
  locale: Locale;
}> = ({ monthly, locale }) => {
  const [mode, setMode] = useState<'authors' | 'commits'>('authors');
  const peakCommitIdx = monthly.reduce(
    (best, cur, idx) => (cur.commits > (monthly[best]?.commits ?? -1) ? idx : best),
    monthly.length - 1
  );
  const peakMonth = monthly[peakCommitIdx] || monthly[monthly.length - 1];
  const [hoverIdx, setHoverIdx] = useState<number | null>(peakCommitIdx);

  const W = 760;
  const H = 264;
  const padL = 40;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const maxY =
    mode === 'authors'
      ? Math.max(...monthly.map((m) => m.authorsTotal), 20)
      : Math.max(...monthly.map((m) => m.commits), 90);
  const niceMax = Math.ceil(maxY / 10) * 10;

  const xAt = (i: number) => padL + (i / Math.max(monthly.length - 1, 1)) * innerW;
  const yAt = (v: number) => padT + innerH - (v / niceMax) * innerH;

  const buildPath = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`).join(' ');

  const buildArea = (vals: number[]) => {
    const line = buildPath(vals);
    return `${line} L ${xAt(vals.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;
  };

  const primarySeries =
    mode === 'authors' ? monthly.map((m) => m.authorsTotal) : monthly.map((m) => m.commits);
  const secondarySeries =
    mode === 'authors' ? monthly.map((m) => m.authorsFirstTime) : monthly.map((m) => m.humanCommits);
  const tertiarySeries = mode === 'authors' ? monthly.map((m) => m.authorsReturning) : null;

  const activeIdx = hoverIdx !== null ? hoverIdx : peakCommitIdx;
  const active = monthly[activeIdx];

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(niceMax * t));

  return (
    <div className="chart-panel">
      <div className="panel-head">
        <div>
          <h3 className="panel-title">
            {mode === 'authors'
              ? locale === 'zh'
                ? '月度活跃贡献者趋势'
                : 'Monthly active contributors'
              : locale === 'zh'
                ? '月度主干提交次数'
                : 'Monthly mainline commits'}
          </h3>
          <p className="panel-sub">
            {mode === 'authors'
              ? locale === 'zh'
                ? '展示当月活跃总人数、首次贡献者与持续回归成员。'
                : 'Total active authors alongside first-time and returning contributors.'
              : locale === 'zh'
                ? `下半年迭代提速，${peakMonth.labelZh}达到全年单月峰值（${peakMonth.commits} 次提交）。`
                : `Commit velocity accelerated in H2, peaking at ${peakMonth.commits} commits in ${peakMonth.labelEn}.`}
          </p>
        </div>
        <div className="segmented" role="tablist" aria-label={locale === 'zh' ? '图表模式' : 'Chart mode'}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'authors'}
            className={`seg-opt ${mode === 'authors' ? 'active' : ''}`}
            onClick={() => setMode('authors')}
          >
            {locale === 'zh' ? '活跃作者' : 'Authors'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'commits'}
            className={`seg-opt ${mode === 'commits' ? 'active' : ''}`}
            onClick={() => setMode('commits')}
          >
            {locale === 'zh' ? '提交次数' : 'Commits'}
          </button>
        </div>
      </div>

      <div className="chart-readout tabular">
        <span className="readout-month mono">
          {locale === 'zh' ? `2026 年 ${active.labelZh}` : `${active.labelEn} 2026`}
        </span>
        {mode === 'authors' ? (
          <>
            <span className="readout-metric">
              <span className="swatch swatch-primary" />
              {locale === 'zh' ? `总计 ${active.authorsTotal} 人` : `Total ${active.authorsTotal}`}
            </span>
            <span className="readout-metric">
              <span className="swatch swatch-secondary" />
              {locale === 'zh' ? `首次贡献 ${active.authorsFirstTime} 人` : `First-time ${active.authorsFirstTime}`}
            </span>
            <span className="readout-metric">
              <span className="swatch swatch-tertiary" />
              {locale === 'zh' ? `持续回归 ${active.authorsReturning} 人` : `Returning ${active.authorsReturning}`}
            </span>
          </>
        ) : (
          <>
            <span className="readout-metric">
              <span className="swatch swatch-primary" />
              {locale === 'zh' ? `全部提交 ${active.commits} 次` : `All commits ${active.commits}`}
            </span>
            <span className="readout-metric">
              <span className="swatch swatch-secondary" />
              {locale === 'zh' ? `开发者提交 ${active.humanCommits} 次` : `Human commits ${active.humanCommits}`}
            </span>
          </>
        )}
      </div>

      <div className="svg-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label="Monthly trajectory chart">
          <defs>
            <linearGradient id="areaCrimson" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {yTicks.map((tv) => (
            <g key={tv}>
              <line
                x1={padL}
                x2={W - padR}
                y1={yAt(tv)}
                y2={yAt(tv)}
                stroke="var(--hairline)"
                strokeDasharray={tv === 0 ? undefined : '3 4'}
              />
              <text
                x={padL - 10}
                y={yAt(tv) + 4}
                textAnchor="end"
                className="svg-axis-label mono tabular"
              >
                {tv}
              </text>
            </g>
          ))}

          <line
            x1={xAt(activeIdx)}
            x2={xAt(activeIdx)}
            y1={padT}
            y2={padT + innerH}
            stroke="var(--hairline-strong)"
            strokeDasharray="3 3"
          />

          <path d={buildArea(primarySeries)} fill="url(#areaCrimson)" />
          <path
            d={buildPath(primarySeries)}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d={buildPath(secondarySeries)}
            fill="none"
            stroke="var(--fg-secondary)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          {tertiarySeries && (
            <path
              d={buildPath(tertiarySeries)}
              fill="none"
              stroke="var(--fg-dim)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeLinejoin="round"
            />
          )}

          {monthly.map((m, i) => {
            const isHot = i === activeIdx;
            return (
              <g
                key={m.month}
                onMouseEnter={() => setHoverIdx(i)}
                onClick={() => setHoverIdx(i)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={xAt(i) - innerW / 24}
                  y={padT}
                  width={innerW / 12}
                  height={innerH + padB}
                  fill="transparent"
                />
                <circle
                  cx={xAt(i)}
                  cy={yAt(primarySeries[i])}
                  r={isHot ? 5 : 2.8}
                  fill="var(--bg-surface)"
                  stroke="var(--accent)"
                  strokeWidth={isHot ? 2.4 : 1.7}
                />
                <circle
                  cx={xAt(i)}
                  cy={yAt(secondarySeries[i])}
                  r={isHot ? 4 : 2.3}
                  fill="var(--bg-surface)"
                  stroke="var(--fg-secondary)"
                  strokeWidth={isHot ? 2 : 1.4}
                />
                {tertiarySeries && (
                  <circle
                    cx={xAt(i)}
                    cy={yAt(tertiarySeries[i])}
                    r={isHot ? 3.5 : 2}
                    fill="var(--fg-dim)"
                  />
                )}
                <text
                  x={xAt(i)}
                  y={H - 10}
                  textAnchor="middle"
                  className={`svg-axis-label ${isHot ? 'is-hot' : ''}`}
                >
                  {locale === 'zh' ? m.labelZh : m.labelEn}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export const WorkstreamStackedChart: React.FC<{
  monthly: MonthlyStat[];
  locale: Locale;
}> = ({ monthly, locale }) => {
  const [scale, setScale] = useState<'count' | 'share'>('count');
  const maxTotal = Math.max(...monthly.map((m) => m.commits), 1);

  return (
    <div className="chart-panel">
      <div className="panel-head">
        <div>
          <h3 className="panel-title">
            {locale === 'zh' ? '各月工程工作流构成' : 'Monthly workstream composition'}
          </h3>
          <p className="panel-sub">
            {locale === 'zh'
              ? '按新特性、缺陷修复、文档与技能、CI 及单测拆解月度构成。'
              : 'Breakdown of features, bug fixes, docs & skills, and CI or tests by month.'}
          </p>
        </div>
        <div className="segmented" role="tablist" aria-label={locale === 'zh' ? '比例切换' : 'Scale toggle'}>
          <button
            type="button"
            role="tab"
            aria-selected={scale === 'count'}
            className={`seg-opt ${scale === 'count' ? 'active' : ''}`}
            onClick={() => setScale('count')}
          >
            {locale === 'zh' ? '提交数' : 'Commits'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scale === 'share'}
            className={`seg-opt ${scale === 'share' ? 'active' : ''}`}
            onClick={() => setScale('share')}
          >
            {locale === 'zh' ? '占比 %' : 'Share %'}
          </button>
        </div>
      </div>

      <div className="legend-row">
        <span className="legend-item">
          <span className="swatch swatch-primary" />
          {locale === 'zh' ? '新特性 Feature' : 'Feature'}
        </span>
        <span className="legend-item">
          <span className="swatch swatch-secondary" />
          {locale === 'zh' ? '缺陷修复 Bugfix' : 'Bugfix'}
        </span>
        <span className="legend-item">
          <span className="swatch swatch-tertiary" />
          {locale === 'zh' ? '文档与 Skills' : 'Docs & Skills'}
        </span>
        <span className="legend-item">
          <span className="swatch swatch-muted" />
          {locale === 'zh' ? 'CI / 测试 / 重构' : 'CI / Tests / Refactor'}
        </span>
      </div>

      <div className="stacked-list">
        {monthly.map((m) => {
          const total = Math.max(m.commits, 1);
          const denom = scale === 'count' ? maxTotal : total;
          const wFeat = (m.workMix.feature / denom) * 100;
          const wBug = (m.workMix.bugfix / denom) * 100;
          const wDocs = (m.workMix.docs / denom) * 100;
          const wOther = (m.workMix.other / denom) * 100;

          return (
            <div key={m.month} className="stacked-row">
              <span className="stacked-month mono tabular">{locale === 'zh' ? m.labelZh : m.labelEn}</span>
              <div
                className="stacked-bar-rail"
                title={`${m.month}: Feature ${m.workMix.feature}, Bugfix ${m.workMix.bugfix}, Docs ${m.workMix.docs}, Other ${m.workMix.other}`}
              >
                <svg width="100%" height="18" preserveAspectRatio="none" aria-hidden="true">
                  <rect x="0%" y="2" width={`${wFeat}%`} height="14" rx="2" fill="var(--accent)" />
                  <rect x={`${wFeat}%`} y="2" width={`${wBug}%`} height="14" fill="var(--fg-secondary)" />
                  <rect x={`${wFeat + wBug}%`} y="2" width={`${wDocs}%`} height="14" fill="var(--fg-dim)" />
                  <rect x={`${wFeat + wBug + wDocs}%`} y="2" width={`${wOther}%`} height="14" rx="2" fill="var(--bg-surface-2)" />
                </svg>
              </div>
              <span className="stacked-val mono tabular">
                {scale === 'count' ? m.commits : `${Math.round((m.workMix.feature / total) * 100)}%`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CommitCadenceHeatmap: React.FC<{
  heatmap: number[][];
  locale: Locale;
}> = ({ heatmap, locale }) => {
  const [cellInfo, setCellInfo] = useState<{ d: number; h: number; v: number } | null>(null);
  const flatVals = heatmap.flat();
  const maxVal = Math.max(...flatVals, 1);
  const totalCommits = flatVals.reduce((acc, n) => acc + n, 0);
  const days = locale === 'zh' ? WEEKDAYS_ZH : WEEKDAYS_EN;

  const cellOpacity = (v: number) => {
    if (v === 0) return 0;
    return 0.16 + (v / maxVal) * 0.84;
  };

  return (
    <div className="chart-panel">
      <div className="panel-head">
        <div>
          <h3 className="panel-title">
            {locale === 'zh' ? '主干提交时段分布（UTC+8）' : 'Mainline commit cadence (UTC+8)'}
          </h3>
          <p className="panel-sub">
            {cellInfo
              ? locale === 'zh'
                ? `${days[cellInfo.d]} ${String(cellInfo.h).padStart(2, '0')}:00 时段累计 ${cellInfo.v} 次提交。`
                : `${days[cellInfo.d]} at ${String(cellInfo.h).padStart(2, '0')}:00 UTC+8 recorded ${cellInfo.v} commits.`
              : locale === 'zh'
                ? `基于 2026 年 ${totalCommits} 次主干提交时间戳绘制，悬停任意时段格子查看次数。`
                : `Plotted from ${totalCommits} mainline commit timestamps in 2026. Hover any hour cell to inspect.`}
          </p>
        </div>
      </div>

      <div className="heatmap-scroll">
        <div className="heatmap-grid">
          <div className="heatmap-hours">
            <span />
            {[0, 4, 8, 12, 16, 20, 23].map((hr) => (
              <span
                key={hr}
                style={{
                  gridRow: 1,
                  gridColumn: hr === 23 ? '24 / 26' : `${hr + 2} / span 2`,
                  textAlign: hr === 23 ? 'right' : 'left',
                  whiteSpace: 'nowrap',
                }}
                className="mono tabular"
              >
                {String(hr).padStart(2, '0')}
              </span>
            ))}
          </div>
          {heatmap.map((row, dIdx) => (
            <div key={days[dIdx]} className="heatmap-row">
              <span className="heatmap-day">{days[dIdx]}</span>
              {row.map((val, hIdx) => (
                <button
                  key={hIdx}
                  type="button"
                  className="heatmap-cell"
                  onMouseEnter={() => setCellInfo({ d: dIdx, h: hIdx, v: val })}
                  onFocus={() => setCellInfo({ d: dIdx, h: hIdx, v: val })}
                  aria-label={`${days[dIdx]} ${hIdx}:00, ${val} commits`}
                  style={{
                    backgroundColor:
                      val === 0
                        ? 'var(--heatmap-empty)'
                        : `color-mix(in srgb, var(--accent) ${Math.round(cellOpacity(val) * 100)}%, var(--heatmap-empty))`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

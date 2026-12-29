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

export type Locale = 'zh' | 'en';
export type Theme = 'light' | 'dark';
export type AspectMode = 'portrait' | 'square' | 'landscape';
export type ShareChannel = 'xiaohongshu' | 'wechat-friend' | 'wechat-moments';

export interface ReleaseItem {
  tag: string;
  date: string;
  month: string;
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
}

export interface MilestoneItem {
  date: string;
  month: string;
  category: 'release' | 'ops' | 'quant' | 'compilation' | 'ecosystem';
  hash: string;
  author: string;
  authorUrl?: string;
  authorAvatar?: string;
  titleEn: string;
  titleZh: string;
  descEn: string;
  descZh: string;
}

export interface MonthlyStat {
  month: string;
  labelEn: string;
  labelZh: string;
  commits: number;
  humanCommits: number;
  authorsTotal: number;
  authorsFirstTime: number;
  authorsReturning: number;
  workMix: {
    feature: number;
    bugfix: number;
    docs: number;
    other: number;
  };
}

export interface ComponentGrowthItem {
  id: string;
  nameEn: string;
  nameZh: string;
  h1Commits: number;
  h2Commits: number;
  totalCommits: number;
  commitRatio: number;
  h1Authors: number;
  h2Authors: number;
  authorRatio: number;
}

export interface ArchetypeMeta {
  id: string;
  titleEn: string;
  titleZh: string;
  descEn: string;
  descZh: string;
  count: number;
}

export interface RankedItem {
  id: string;
  nameEn: string;
  nameZh: string;
  count: number;
}

export interface CoBuilderItem {
  handle: string;
  gitcodeUrl?: string;
  avatarUrl?: string;
  score: number;
  sharedFiles: number;
  commits: number;
}

export interface CommitHighlight {
  hash: string;
  date: string;
  subject: string;
  added: number;
  deleted: number;
}

export interface ContributorProfile {
  handle: string;
  gitcodeLogin?: string;
  displayName?: string;
  avatarUrl?: string;
  gitcodeUrl?: string;
  isBot: boolean;
  rank: number | null;
  topPercent: number | null;
  firstSeen: string;
  lastSeen: string;
  commits2026: number;
  commitsAllTime: number;
  added: number;
  deleted: number;
  filesTouched: number;
  activeMonths: number;
  monthlyCommits: number[];
  peakMonthIndex: number;
  peakMonthCount: number;
  peakDay: string;
  peakDayCount: number;
  peakHour: number;
  nightCommits: number;
  weekendCommits: number;
  longestStreak: number;
  releasesShipped: string[];
  primaryModule: string;
  primaryModuleEn: string;
  primaryModuleZh: string;
  topModules: RankedItem[];
  topWorkTypes: RankedItem[];
  nightmareFile: {
    path: string;
    commits: number;
    churn?: number;
  } | null;
  topTech: RankedItem[];
  coBuilders: CoBuilderItem[];
  biggestCommit: CommitHighlight | null;
  signatureCommits: CommitHighlight[];
  archetypeId: string;
}

export interface YearbookDataset {
  meta: {
    repo: string;
    branch: string;
    windowStart: string;
    windowEnd: string;
    repoFirstCommit: string;
    generatedAt: string;
    botHandles: string[];
    botCommits2026: number;
  };
  summary: {
    commits2026: number;
    commitsAllTime: number;
    humanContributors2026: number;
    firstTimeContributors2026: number;
    returningContributors2026: number;
    repeatContributors2026: number;
    releases2026: number;
    h1Commits: number;
    h2Commits: number;
    h2GrowthFactor: number;
    linesAdded2026: number;
    linesDeleted2026: number;
    peakMonth: string;
    peakMonthCommits: number;
    codebaseLines: number;
    codebaseFiles: number;
  };
  releases: ReleaseItem[];
  milestones: MilestoneItem[];
  monthly: MonthlyStat[];
  componentGrowth: ComponentGrowthItem[];
  heatmap: number[][];
  archetypes: ArchetypeMeta[];
  contributors: ContributorProfile[];
}

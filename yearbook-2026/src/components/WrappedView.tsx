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
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Download,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import type {
  ArchetypeMeta,
  AspectMode,
  ContributorProfile,
  Locale,
  ShareChannel,
  YearbookDataset,
} from '../types';
import {
  MONTHS_EN,
  MONTHS_SHORT_EN,
  MONTHS_ZH,
  formatCompact,
  formatNumber,
  getTimePersona,
} from '../i18n';
import { ArchetypeEmblem, AvatarMonogram } from './AvatarCrest';
import { AnimatedNumber, TiltPosterCard } from './WrappedMotion';
import { WrappedSceneCanvas } from './WrappedSceneCanvas';
import { WeChatLogo, WeChatMomentsLogo, XiaohongshuLogo } from './BrandIcons';
import { CollectorCardSurface, type CardExportLayout } from './CollectorCardSurface';
import { HandleLookupForm } from './HandleLookupForm';
import {
  captureElementToBlob,
  captureElementToPngDataUrl,
  triggerDataUrlDownload,
} from '../utils/captureCard';

interface WrappedViewProps {
  data: YearbookDataset;
  locale: Locale;
  initialHandle: string | null;
  onSelectHandle: (handle: string | null) => void;
  onBackToYearbook: () => void;
}

type ShotMode = 'slide' | 'save' | ShareChannel;

interface ShotOverlayState {
  mode: ShotMode;
  dataUrl: string;
  filename: string;
  headline: string;
  subline: string;
  copiedImage: boolean;
}

const TOTAL_SLIDES = 11;
const XHS_PUBLISH_URL = 'https://creator.xiaohongshu.com/publish/publish?from=menu&target=image';

export const WrappedView: React.FC<WrappedViewProps> = ({
  data,
  locale,
  initialHandle,
  onSelectHandle,
  onBackToYearbook,
}) => {
  const [aspect, setAspect] = useState<AspectMode>('landscape');
  const [slide, setSlide] = useState(0);
  const [burstPoint, setBurstPoint] = useState<{ x: number; y: number; seq: number } | null>(null);
  const [busyAction, setBusyAction] = useState<ShotMode | null>(null);
  const [shotOverlay, setShotOverlay] = useState<ShotOverlayState | null>(null);
  const [hideRank, setHideRank] = useState(false);
  const [hideLines, setHideLines] = useState(false);
  const [momentsStyle, setMomentsStyle] = useState<'geek' | 'grateful' | 'humble'>('geek');
  const [toastMsg, setToastMsg] = useState('');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const exportLandscapeRef = useRef<HTMLDivElement | null>(null);
  const exportPortraitRef = useRef<HTMLDivElement | null>(null);
  const exportXhsRef = useRef<HTMLDivElement | null>(null);

  const archetypeMap = useMemo(() => {
    const map: Record<string, ArchetypeMeta> = {};
    data.archetypes.forEach((a) => {
      map[a.id] = a;
    });
    return map;
  }, [data.archetypes]);

  const profile: ContributorProfile | null = useMemo(() => {
    if (!initialHandle) return null;
    return (
      data.contributors.find(
        (c) =>
          c.handle.toLowerCase() === initialHandle.toLowerCase() ||
          (c.gitcodeLogin && c.gitcodeLogin.toLowerCase() === initialHandle.toLowerCase())
      ) || null
    );
  }, [data.contributors, initialHandle]);

  useEffect(() => {
    setSlide(0);
    setShotOverlay(null);
    setToastMsg('');
  }, [initialHandle]);

  useEffect(() => {
    if (!profile) return;
    const onKey = (e: KeyboardEvent) => {
      if (shotOverlay) {
        if (e.key === 'Escape') setShotOverlay(null);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlide((s) => Math.max(0, s - 1));
      } else if (e.key === 'Escape') {
        onSelectHandle(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [profile, shotOverlay, onSelectHandle]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 3200);
  };

  const handleBackdropTap = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select, textarea, .shot-overlay')) return;
    if (slide >= 9) {
      setBurstPoint((prev) => ({
        x: e.clientX,
        y: e.clientY,
        seq: (prev?.seq || 0) + 1,
      }));
    }
  };

  // BRIGHT RED & WHITE POSTCARD LOOKUP SCREEN WITH LIVING RISOGRAPH CANVAS BEHIND IT
  if (!profile) {
    return (
      <main className="wrapped-shell">
        <WrappedSceneCanvas slide={0} subtle className="wrapped-lookup-scene" />

        <div className="wrapped-lookup-card rise-card">
          <div className="lookup-card-ribbon mono">
            <span>MINDIE SD · 2026 WRAPPED</span>
            <span>ANNUAL POSTCARD</span>
          </div>

          <div className="lookup-card-inner">
            <button type="button" className="wrapped-back-link" onClick={onBackToYearbook}>
              <ArrowLeft size={15} />
              <span>{locale === 'zh' ? '返回 2026 年鉴' : 'Back to Yearbook'}</span>
            </button>

            <h1 className="wrapped-hero-title">
              {locale === 'zh' ? 'MindIE SD 2026 个人年度报告' : 'MindIE SD 2026 Wrapped'}
            </h1>
            <p className="wrapped-hero-sub">
              {locale === 'zh'
                ? '基于 Ascend/MindIE-SD 2026 主干真实提交生成，输入本人 GitCode 用户名查看专属纪念明信片。'
                : 'Built from Ascend/MindIE-SD 2026 mainline commits. Enter your GitCode handle to open your personal postcard.'}
            </p>

            <HandleLookupForm
              contributors={data.contributors}
              locale={locale}
              placeholder={locale === 'zh' ? '输入 GitCode 用户名' : 'Your GitCode handle'}
              buttonLabel={locale === 'zh' ? '生成报告' : 'Open'}
              onSelect={(handle) => onSelectHandle(handle)}
              className="lookup-form"
            />

            <div className="aspect-picker">
              <span className="aspect-label">
                {locale === 'zh' ? '纪念卡画幅' : 'Postcard format'}
              </span>
              <div className="segmented" role="tablist" aria-label="Slide format">
                {(
                  [
                    { id: 'portrait', zh: '竖版 9:16', en: 'Portrait' },
                    { id: 'square', zh: '方图 1:1', en: 'Square' },
                    { id: 'landscape', zh: '横版 16:9', en: 'Landscape' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={aspect === opt.id}
                    className={`seg-opt ${aspect === opt.id ? 'active' : ''}`}
                    onClick={() => setAspect(opt.id)}
                  >
                    {locale === 'zh' ? opt.zh : opt.en}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const arch = archetypeMap[profile.archetypeId] || data.archetypes[0];
  const commitsCount = profile.commits2026 || profile.commitsAllTime;
  const peakMonthName =
    locale === 'zh' ? MONTHS_ZH[profile.peakMonthIndex] : MONTHS_EN[profile.peakMonthIndex];
  const timePersona = getTimePersona(profile.peakHour, profile.nightCommits, commitsCount, locale);
  const maxMonthly = Math.max(...profile.monthlyCommits, 1);
  const maxMod = Math.max(...profile.topModules.map((m) => m.count), 1);
  const maxWork = Math.max(...profile.topWorkTypes.map((w) => w.count), 1);
  const profileGitCodeUrl =
    profile.gitcodeUrl || `https://gitcode.com/${encodeURIComponent(profile.handle)}`;
  const daysSinceFirst = Math.max(
    1,
    Math.round(
      (new Date(data.meta.windowEnd).getTime() - new Date(profile.firstSeen).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );
  const beatPercent = profile.topPercent
    ? Math.min(99, Math.max(10, 100 - profile.topPercent))
    : null;

  const rankClause = !hideRank && profile.topPercent ? `（年度前 ${profile.topPercent}%）` : '';
  const lineClause = hideLines
    ? `累计触达 ${profile.filesTouched} 个核心文件`
    : `留下 +${formatCompact(profile.added)} / −${formatCompact(profile.deleted)} 行代码足迹`;

  const xhsCaption = `我的 MindIE SD 2026 开源年度纪念卡！\n\n今年获得年度称号「${arch.titleZh}」${rankClause}，在 Ascend/MindIE-SD 主干完成 ${formatNumber(commitsCount, 'zh')} 次提交，${lineClause}，深耕「${profile.primaryModuleZh}」，一起见证了 ${profile.releasesShipped.length} 次版本发布。\n\n#MindIESD #昇腾 #开源年度报告 #MindIESDWrapped2026`;

  const momentsTexts: Record<'geek' | 'grateful' | 'humble', string> = {
    geek: `2026 开源小结：在 MindIE SD 完成 ${commitsCount} 次主干提交，年度称号「${arch.titleZh}」。继续在昇腾 NPU 上把多模态扩散推理做到极致。`,
    grateful: `这一年和 MindIE SD 社区的伙伴一起走过 ${profile.releasesShipped.length} 次版本发布，感谢每一行并肩落盘的代码，2026 收官快乐。`,
    humble: `刚生成了我的 MindIE SD 2026 年度纪念卡，今年是「${arch.titleZh}」，发一张年度明信片留念。`,
  };

  const getExportRefForMode = (mode: ShotMode): { el: HTMLElement | null; layout: CardExportLayout } => {
    if (mode === 'xiaohongshu') return { el: exportXhsRef.current, layout: 'xiaohongshu' };
    if (mode === 'wechat-moments') return { el: exportPortraitRef.current, layout: 'portrait' };
    return { el: exportLandscapeRef.current, layout: aspect };
  };

  // vLLM-style per-slide PNG capture (captures the live illustrated slide including canvas!)
  const handleDownloadCurrentSlide = async () => {
    if (!stageRef.current || busyAction) return;
    setBusyAction('slide');
    try {
      const filename = `mindie-sd-2026-${profile.handle}-slide-${slide + 1}-${aspect}.png`;
      const dataUrl = await captureElementToPngDataUrl(stageRef.current, '#FAF7F2');
      triggerDataUrlDownload(dataUrl, filename);
      setShotOverlay({
        mode: 'slide',
        dataUrl,
        filename,
        headline: locale === 'zh' ? '当前画页 PNG 已保存' : 'Your slide PNG is ready',
        subline:
          locale === 'zh'
            ? '若未自动开始下载，可右键或长按下方成图保存。'
            : 'If download did not start, press and hold or right-click the image to save.',
        copiedImage: false,
      });
    } finally {
      setBusyAction(null);
    }
  };

  // vLLM-style clipboard-first share & instant in-card shot overlay
  const runCardShare = async (mode: Exclude<ShotMode, 'slide'>, skipAutoAction = false) => {
    const { el, layout } = getExportRefForMode(mode);
    if (!el) return;
    setBusyAction(mode);
    try {
      const filename = `mindie-sd-2026-${profile.handle}-${layout}.png`;
      const [dataUrl, blob] = await Promise.all([
        captureElementToPngDataUrl(el, '#F4F0EA'),
        captureElementToBlob(el, '#F4F0EA'),
      ]);

      let copiedImage = false;
      if (!skipAutoAction && blob && 'ClipboardItem' in window && navigator.clipboard?.write) {
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          copiedImage = true;
        } catch {
          copiedImage = false;
        }
      }

      if (mode === 'save') {
        if (!skipAutoAction) triggerDataUrlDownload(dataUrl, filename);
        setShotOverlay({
          mode: 'save',
          dataUrl,
          filename,
          headline: locale === 'zh' ? '高清纪念明信片已生成' : 'Your postcard PNG is ready',
          subline: copiedImage
            ? locale === 'zh'
              ? '已同步保存原图并复制到剪贴板，随时可粘贴发送。'
              : 'Saved to downloads and copied to clipboard.'
            : locale === 'zh'
              ? '已触发原图下载，也可右键或长按下方预览保存。'
              : 'Saved to downloads. Right-click or long-press the preview to save.',
          copiedImage,
        });
        return;
      }

      if (mode === 'xiaohongshu') {
        if (!skipAutoAction) {
          triggerDataUrlDownload(dataUrl, filename);
          await navigator.clipboard.writeText(xhsCaption).catch(() => {});
        }
        setShotOverlay({
          mode: 'xiaohongshu',
          dataUrl,
          filename,
          headline: locale === 'zh' ? '小红书 3:4 纪念卡已就绪' : 'Xiaohongshu 3:4 card ready',
          subline:
            locale === 'zh'
              ? '已保存 3:4 高清卡片并复制笔记文案，点击下方前往小红书上传图片并粘贴发布。'
              : 'Saved 3:4 card and copied caption. Continue to Xiaohongshu Creator Center to publish.',
          copiedImage,
        });
        return;
      }

      if (mode === 'wechat-friend') {
        if (!skipAutoAction && blob && typeof navigator.share === 'function') {
          const file = new File([blob], filename, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
              await navigator.share({
                title: `MindIE SD 2026 年度纪念卡 · @${profile.handle}`,
                text: momentsTexts.geek,
                files: [file],
              });
              return;
            } catch {
              // Fall through to in-card preview overlay
            }
          }
        }
        if (!skipAutoAction && !copiedImage) {
          triggerDataUrlDownload(dataUrl, filename);
        }
        setShotOverlay({
          mode: 'wechat-friend',
          dataUrl,
          filename,
          headline: copiedImage
            ? locale === 'zh'
              ? '原图已复制到剪贴板！'
              : 'Card copied to clipboard!'
            : locale === 'zh'
              ? '原图已保存，可拖入微信发送'
              : 'Card downloaded for WeChat',
          subline: copiedImage
            ? locale === 'zh'
              ? '打开微信好友或技术群聊天框，按 ⌘V / Ctrl+V 即可直接发送高清原图。'
              : 'Open any WeChat chat and press ⌘V / Ctrl+V to paste the card.'
            : locale === 'zh'
              ? '已下载原图，也可右键下方卡片复制图片发给微信好友。'
              : 'Right-click the preview below to copy or send directly in WeChat.',
          copiedImage,
        });
        return;
      }

      if (mode === 'wechat-moments') {
        if (!skipAutoAction) {
          triggerDataUrlDownload(dataUrl, filename);
          await navigator.clipboard.writeText(momentsTexts[momentsStyle]).catch(() => {});
        }
        setShotOverlay({
          mode: 'wechat-moments',
          dataUrl,
          filename,
          headline: locale === 'zh' ? '朋友圈竖版明信片已保存' : 'Moments vertical card saved',
          subline:
            locale === 'zh'
              ? '已保存 9:16 竖版原图并复制配文，发朋友圈选图粘贴即可。'
              : 'Saved vertical postcard and copied caption for Moments.',
          copiedImage,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  // Refresh live preview inside #shot when user toggles hideRank / hideLines
  const handleTogglePrivacy = (field: 'rank' | 'lines') => {
    if (field === 'rank') setHideRank((v) => !v);
    else setHideLines((v) => !v);
    if (shotOverlay && shotOverlay.mode !== 'slide') {
      const targetMode = shotOverlay.mode;
      window.setTimeout(() => {
        runCardShare(targetMode, true);
      }, 60);
    }
  };

  return (
    <main className="wrapped-shell" onClick={handleBackdropTap}>
      <div className="deck-workspace">
        <div className="deck-topbar">
          <button type="button" className="wrapped-back-link" onClick={() => onSelectHandle(null)}>
            <Search size={14} />
            <span>{locale === 'zh' ? '更换 ID' : 'Change ID'}</span>
          </button>

          <div className="segmented" role="tablist" aria-label="Canvas aspect">
            {(
              [
                { id: 'portrait', zh: '竖版', en: 'Portrait' },
                { id: 'square', zh: '方图', en: 'Square' },
                { id: 'landscape', zh: '横版', en: 'Landscape' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={aspect === opt.id}
                className={`seg-opt ${aspect === opt.id ? 'active' : ''}`}
                onClick={() => setAspect(opt.id)}
              >
                {locale === 'zh' ? opt.zh : opt.en}
              </button>
            ))}
          </div>

          <button type="button" className="wrapped-back-link" onClick={onBackToYearbook}>
            <ArrowLeft size={14} />
            <span>{locale === 'zh' ? '返回年鉴' : 'Yearbook'}</span>
          </button>
        </div>

        <div ref={stageRef} className={`slide-stage aspect-${aspect}`}>
          {/* LAYER 1: LIVE ANIMATED RISOGRAPH PRINTMAKING CANVAS INSIDE THE CARD */}
          <WrappedSceneCanvas slide={slide} burstPoint={burstPoint} />

          {/* LAYER 2: FOREGROUND EDITORIAL UI & CONTENT */}
          <div className="slide-frame-layer">
            <div className="slide-top-strip">
              <div className="progress-track" role="tablist" aria-label="Story progress">
                {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`progress-pill ${idx <= slide ? 'filled' : ''} ${idx === slide ? 'current' : ''}`}
                    aria-label={`Slide ${idx + 1} of ${TOTAL_SLIDES}`}
                    onClick={() => {
                      setShotOverlay(null);
                      setSlide(idx);
                    }}
                  />
                ))}
              </div>
              <div className="slide-folio-bar">
                <span className="slide-brand-lockup mono">
                  <span className="slide-brand-dot" aria-hidden="true" />
                  <span>MINDIE SD WRAPPED · 2026</span>
                </span>

                <div className="slide-folio-right">
                  <span className="mono tabular">
                    {String(slide + 1).padStart(2, '0')} / {String(TOTAL_SLIDES).padStart(2, '0')}
                  </span>
                  {slide < TOTAL_SLIDES - 1 && (
                    <button
                      type="button"
                      className="slide-dl-btn"
                      data-export-hide="true"
                      disabled={busyAction !== null}
                      onClick={handleDownloadCurrentSlide}
                      title={locale === 'zh' ? '保存当前画页为 PNG' : 'Download this slide as PNG'}
                      aria-label={locale === 'zh' ? '保存当前画页为 PNG' : 'Download this slide as PNG'}
                    >
                      <Download size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="slide-body" key={`${profile.handle}-${slide}`}>
              {/* SLIDE 0: PERSONAL GREETING */}
              {slide === 0 && (
                <div className="slide-centered">
                  <a
                    href={profileGitCodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="postcard-avatar-frame rise"
                    style={{ '--i': 0 } as React.CSSProperties}
                    title={locale === 'zh' ? '前往 GitCode 主页' : 'Visit GitCode profile'}
                  >
                    <AvatarMonogram handle={profile.handle} avatarUrl={profile.avatarUrl} size={86} />
                  </a>

                  <h2 className="slide-display-xl rise" style={{ '--i': 1 } as React.CSSProperties}>
                    {locale === 'zh' ? (
                      <>
                        你好，
                        <a
                          href={profileGitCodeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="wrapped-handle-link"
                        >
                          @{profile.handle}
                        </a>
                      </>
                    ) : (
                      <>
                        Hello,{' '}
                        <a
                          href={profileGitCodeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="wrapped-handle-link"
                        >
                          @{profile.handle}
                        </a>
                      </>
                    )}
                  </h2>

                  <p className="slide-lead rise" style={{ '--i': 2 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? `从 ${profile.firstSeen} 的首次提交开始，你在 2026 年与 MindIE SD 共同走过了 ${daysSinceFirst} 天。`
                      : `Since your first commit on ${profile.firstSeen}, you spent ${daysSinceFirst} days building MindIE SD in 2026.`}
                  </p>
                  <p className="slide-footnote-pill mono tabular rise" style={{ '--i': 3 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? `2026 提交窗口 · ${profile.firstSeen} — ${profile.lastSeen}`
                      : `Active window · ${profile.firstSeen} — ${profile.lastSeen}`}
                  </p>
                </div>
              )}

              {/* SLIDE 1: MAINLINE COMMITS */}
              {slide === 1 && (
                <div className="slide-centered">
                  <div className="slide-big-stat tabular rise" style={{ '--i': 0 } as React.CSSProperties}>
                    <AnimatedNumber
                      value={commitsCount}
                      duration={900}
                      format={(n) => formatNumber(n, locale)}
                    />
                  </div>
                  <h2 className="slide-display-lg rise" style={{ '--i': 1 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? '次主干提交，记录你在 2026 的工程交付'
                      : 'mainline commits landed in 2026'}
                  </h2>
                  <p className="slide-lead tabular rise" style={{ '--i': 2 } as React.CSSProperties}>
                    {beatPercent
                      ? locale === 'zh'
                        ? `超越了全仓 ${beatPercent}% 的贡献者，覆盖 ${profile.filesTouched} 个代码与文档文件。`
                        : `Outpacing ${beatPercent}% of all 2026 contributors across ${profile.filesTouched} repository files.`
                      : locale === 'zh'
                        ? `共涉及 ${profile.filesTouched} 个代码与文档文件。`
                        : `Touched ${profile.filesTouched} files across the repository.`}
                  </p>
                  {profile.releasesShipped.length > 0 && (
                    <p className="slide-releases-pill mono tabular rise" style={{ '--i': 3 } as React.CSSProperties}>
                      {locale === 'zh'
                        ? `参与 ${profile.releasesShipped.length} 次发布：${profile.releasesShipped.join(' · ')}`
                        : `Shipped across ${profile.releasesShipped.length} releases: ${profile.releasesShipped.join(' · ')}`}
                    </p>
                  )}
                </div>
              )}

              {/* SLIDE 2: MONTHLY CADENCE */}
              {slide === 2 && (
                <div className="slide-stack">
                  <h2 className="slide-display-lg rise" style={{ '--i': 0 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? `全年 ${profile.activeMonths} / 12 个月保持活跃`
                      : `Active across ${profile.activeMonths} of 12 months`}
                  </h2>
                  <p className="slide-lead rise" style={{ '--i': 1 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? `${peakMonthName}为年度提交峰值（${profile.peakMonthCount} 次）；单日最高在 ${profile.peakDay}（${profile.peakDayCount} 次）。`
                      : `${peakMonthName} was your busiest month (${profile.peakMonthCount} commits), peaking on ${profile.peakDay} (${profile.peakDayCount} in one day).`}
                  </p>

                  <div className="mini-bars vellum-panel rise" style={{ '--i': 2 } as React.CSSProperties}>
                    {profile.monthlyCommits.map((v, i) => {
                      const isPeak = i === profile.peakMonthIndex && v > 0;
                      return (
                        <div key={i} className="mini-bar-col">
                          <div className="mini-bar-track">
                            <div
                              className={`mini-bar-fill bar-rise ${isPeak ? 'is-peak' : ''}`}
                              style={{
                                height: `${v === 0 ? 5 : Math.max(16, (v / maxMonthly) * 100)}%`,
                                animationDelay: `${i * 38}ms`,
                              }}
                            />
                          </div>
                          <span className="mini-bar-lbl mono tabular">
                            {locale === 'zh' ? `${i + 1}` : MONTHS_SHORT_EN[i].slice(0, 1)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="persona-note rise" style={{ '--i': 3 } as React.CSSProperties}>
                    <strong>{timePersona.title}</strong>
                    <span>{timePersona.note}</span>
                  </div>
                </div>
              )}

              {/* SLIDE 3: TOP MODULES */}
              {slide === 3 && (
                <div className="slide-stack">
                  <h2 className="slide-display-lg rise" style={{ '--i': 0 } as React.CSSProperties}>
                    {locale === 'zh' ? '核心深耕模块' : 'Primary codebase focus'}
                  </h2>
                  <p className="slide-lead rise" style={{ '--i': 1 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? `全年共触达 ${profile.filesTouched} 个文件，最集中的模块是「${profile.primaryModuleZh}」。`
                      : `Across ${profile.filesTouched} distinct files, your primary focus was ${profile.primaryModuleEn}.`}
                  </p>

                  <div className="ranked-bars vellum-panel rise" style={{ '--i': 2 } as React.CSSProperties}>
                    {profile.topModules.map((m, idx) => (
                      <div key={m.id} className="ranked-bar-item">
                        <div className="ranked-bar-head">
                          <span>
                            {idx + 1}. {locale === 'zh' ? m.nameZh : m.nameEn}
                          </span>
                          <span className="mono tabular">{m.count}</span>
                        </div>
                        <div className="ranked-bar-rail">
                          <div
                            className="ranked-bar-fill bar-sweep"
                            style={{
                              width: `${Math.max(8, (m.count / maxMod) * 100)}%`,
                              animationDelay: `${160 + idx * 75}ms`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SLIDE 4: WORK TYPE MIX */}
              {slide === 4 && (
                <div className="slide-stack">
                  <h2 className="slide-display-lg rise" style={{ '--i': 0 } as React.CSSProperties}>
                    {locale === 'zh' ? '2026 提交构成' : 'Contribution breakdown'}
                  </h2>
                  <p className="slide-lead rise" style={{ '--i': 1 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? '按新特性开发、缺陷修复、文档规范与测试构建归类你的全年提交。'
                      : 'How your commits spanned features, bug fixes, documentation, and testing.'}
                  </p>

                  <div className="ranked-bars vellum-panel rise" style={{ '--i': 2 } as React.CSSProperties}>
                    {profile.topWorkTypes.map((w, idx) => (
                      <div key={w.id} className="ranked-bar-item">
                        <div className="ranked-bar-head">
                          <span>
                            {idx + 1}. {locale === 'zh' ? w.nameZh : w.nameEn}
                          </span>
                          <span className="mono tabular">{w.count}</span>
                        </div>
                        <div className="ranked-bar-rail">
                          <div
                            className="ranked-bar-fill fill-ink bar-sweep"
                            style={{
                              width: `${Math.max(8, (w.count / maxWork) * 100)}%`,
                              animationDelay: `${160 + idx * 75}ms`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SLIDE 5: CODE FOOTPRINT & MOST REVISITED FILE */}
              {slide === 5 && (
                <div className="slide-centered">
                  <div className="code-delta-pair mono tabular rise" style={{ '--i': 0 } as React.CSSProperties}>
                    <AnimatedNumber
                      value={profile.added}
                      duration={950}
                      prefix="+"
                      format={(n) => formatNumber(n, locale)}
                      className="delta-add"
                    />
                    <AnimatedNumber
                      value={profile.deleted}
                      duration={950}
                      prefix="−"
                      format={(n) => formatNumber(n, locale)}
                      className="delta-del"
                    />
                  </div>
                  <h2 className="slide-display-lg rise" style={{ '--i': 1 } as React.CSSProperties}>
                    {locale === 'zh' ? '行代码与文档的新增与精简' : 'lines added and refined'}
                  </h2>

                  {profile.nightmareFile && (
                    <div className="nightmare-callout vellum-panel rise" style={{ '--i': 2 } as React.CSSProperties}>
                      <span className="nightmare-kicker mono">
                        {profile.nightmareFile.commits >= 2
                          ? locale === 'zh'
                            ? `高频改动文件 · 全年修改 ${profile.nightmareFile.commits} 次`
                            : `Most revisited file · ${profile.nightmareFile.commits} commits`
                          : locale === 'zh'
                            ? `代表改动文件 · 变动 ${profile.nightmareFile.churn ?? 0} 行`
                            : `Largest file change · ${profile.nightmareFile.churn ?? 0} lines`}
                      </span>
                      <code className="nightmare-path mono">{profile.nightmareFile.path}</code>
                      <p className="nightmare-quip">
                        {profile.nightmareFile.commits >= 2
                          ? locale === 'zh'
                            ? '这是你今年反复打磨次数最多的文件。'
                            : 'The file you returned to and refined most often across 2026.'
                          : locale === 'zh'
                            ? '一次干脆的提交完成了最核心的模块落盘。'
                            : 'A focused change that delivered a key part of your work.'}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* SLIDE 6: HARDWARE & STACK FOOTPRINT */}
              {slide === 6 && (
                <div className="slide-stack">
                  <h2 className="slide-display-lg rise" style={{ '--i': 0 } as React.CSSProperties}>
                    {locale === 'zh' ? '昇腾硬件与技术方向' : 'Ascend hardware and stack areas'}
                  </h2>
                  <p className="slide-lead rise" style={{ '--i': 1 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? '2026 年你在不同芯片平台与推理加速方向上的提交分布。'
                      : 'Hardware generations and acceleration layers touched by your commits.'}
                  </p>

                  <div className="tech-grid">
                    {(profile.topTech.length > 0
                      ? profile.topTech
                      : [
                          {
                            id: 'core',
                            nameEn: profile.primaryModuleEn,
                            nameZh: profile.primaryModuleZh,
                            count: commitsCount,
                          },
                        ]
                    ).map((t, idx) => (
                      <div
                        key={t.id}
                        className="tech-row vellum-row rise"
                        style={{ '--i': idx + 2 } as React.CSSProperties}
                      >
                        <span className="tech-idx mono tabular">{idx + 1}</span>
                        <span className="tech-name">{locale === 'zh' ? t.nameZh : t.nameEn}</span>
                        <span className="tech-cnt mono tabular">
                          {t.count} {locale === 'zh' ? '次' : t.count === 1 ? 'commit' : 'commits'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SLIDE 7: SIGNATURE COMMITS */}
              {slide === 7 && (
                <div className="slide-stack">
                  <h2 className="slide-display-lg rise" style={{ '--i': 0 } as React.CSSProperties}>
                    {locale === 'zh' ? '年度代表提交' : 'Notable commits'}
                  </h2>
                  <p className="slide-lead tabular rise" style={{ '--i': 1 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? `最长连续活跃 ${profile.longestStreak} 天${
                          profile.weekendCommits > 0 ? `，含 ${profile.weekendCommits} 次周末提交` : ''
                        }。以下是你的几笔代表性变更：`
                      : `Longest streak of ${profile.longestStreak} day${profile.longestStreak === 1 ? '' : 's'}${
                          profile.weekendCommits > 0 ? `, including ${profile.weekendCommits} weekend commits` : ''
                        }. Selected landings from your year:`}
                  </p>

                  <div className="sig-commits">
                    {profile.signatureCommits.map((sc, idx) => (
                      <div
                        key={sc.hash}
                        className="sig-commit-row vellum-row rise"
                        style={{ '--i': idx + 2 } as React.CSSProperties}
                      >
                        <div className="sig-commit-top mono tabular">
                          <span>{sc.date}</span>
                          <code>{sc.hash}</code>
                          <span className="sig-churn">
                            +{formatCompact(sc.added)} / −{formatCompact(sc.deleted)}
                          </span>
                        </div>
                        <p className="sig-commit-subj">{sc.subject}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SLIDE 8: CO-BUILDERS */}
              {slide === 8 && (
                <div className="slide-stack">
                  <h2 className="slide-display-lg rise" style={{ '--i': 0 } as React.CSSProperties}>
                    {locale === 'zh' ? '核心协作伙伴' : 'Closest co-builders'}
                  </h2>

                  {profile.coBuilders[0] && (
                    <div className="constellation-bridge rise" style={{ '--i': 1 } as React.CSSProperties}>
                      <a
                        href={profileGitCodeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bridge-person"
                      >
                        <AvatarMonogram handle={profile.handle} avatarUrl={profile.avatarUrl} size={48} />
                        <span>@{profile.handle}</span>
                      </a>
                      <div className="bridge-beam" aria-hidden="true">
                        <span className="beam-count mono tabular">
                          {profile.coBuilders[0].sharedFiles > 0
                            ? locale === 'zh'
                              ? `${profile.coBuilders[0].sharedFiles} 个共改文件`
                              : `${profile.coBuilders[0].sharedFiles} shared files`
                            : locale === 'zh'
                              ? '同模块协作'
                              : 'Same module'}
                        </span>
                      </div>
                      <a
                        href={
                          profile.coBuilders[0].gitcodeUrl ||
                          `https://gitcode.com/${encodeURIComponent(profile.coBuilders[0].handle)}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bridge-person"
                      >
                        <AvatarMonogram
                          handle={profile.coBuilders[0].handle}
                          avatarUrl={profile.coBuilders[0].avatarUrl}
                          size={48}
                        />
                        <span>@{profile.coBuilders[0].handle}</span>
                      </a>
                    </div>
                  )}

                  <p className="slide-lead rise" style={{ '--i': 2 } as React.CSSProperties}>
                    {profile.coBuilders[0]
                      ? locale === 'zh'
                        ? `2026 年你与 @${profile.coBuilders[0].handle} 在代码路径上交集最多，感谢彼此的协作与评审。`
                        : `You and @${profile.coBuilders[0].handle} overlapped most across the codebase in 2026.`
                      : locale === 'zh'
                        ? '你在独立负责的模块中稳步推进了功能交付。'
                        : 'You led independent work across your area of the codebase.'}
                  </p>

                  <div className="cobuilders-list">
                    {profile.coBuilders.slice(0, 4).map((cb, idx) => (
                      <a
                        key={cb.handle}
                        href={cb.gitcodeUrl || `https://gitcode.com/${encodeURIComponent(cb.handle)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cobuilder-row vellum-row rise"
                        style={{ '--i': idx + 3 } as React.CSSProperties}
                      >
                        <AvatarMonogram handle={cb.handle} avatarUrl={cb.avatarUrl} size={32} />
                        <span className="cobuilder-handle">
                          <span className="cobuilder-handle-text">@{cb.handle}</span>
                          <ArrowUpRight size={13} className="ext-arrow" aria-hidden="true" />
                        </span>
                        <span className="cobuilder-overlap mono tabular">
                          {cb.sharedFiles > 0
                            ? locale === 'zh'
                              ? `共同修改 ${cb.sharedFiles} 个文件`
                              : `${cb.sharedFiles} ${cb.sharedFiles === 1 ? 'shared file' : 'shared files'}`
                            : locale === 'zh'
                              ? `同模块 · ${cb.commits} 次`
                              : `Same module · ${cb.commits}`}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* SLIDE 9: ARCHETYPE SEAL + CONTINUOUS PRINT CONFETTI */}
              {slide === 9 && (
                <div className="slide-centered">
                  <div className="coronation-emblem-wrap rise" style={{ '--i': 0 } as React.CSSProperties}>
                    <ArchetypeEmblem archetypeId={arch.id} size={98} />
                  </div>

                  <span className="archetype-kicker mono rise" style={{ '--i': 1 } as React.CSSProperties}>
                    {locale === 'zh' ? 'YOUR 2026 ARCHETYPE · 年度画像' : 'YOUR 2026 ARCHETYPE'}
                  </span>

                  <h2 className="slide-display-xl coronation-title rise" style={{ '--i': 2 } as React.CSSProperties}>
                    {locale === 'zh' ? arch.titleZh : arch.titleEn}
                  </h2>
                  <p className="slide-lead rise" style={{ '--i': 3 } as React.CSSProperties}>
                    {locale === 'zh' ? arch.descZh : arch.descEn}
                  </p>
                  <p className="slide-footnote-pill rise" style={{ '--i': 4 } as React.CSSProperties}>
                    {locale === 'zh'
                      ? `谢谢你，@${profile.handle}。期待 2027 年继续在 MindIE SD 并肩共建。`
                      : `Thank you, @${profile.handle}. See you on mainline in 2027.`}
                  </p>
                </div>
              )}

              {/* SLIDE 10: 3D RED & WHITE COLLECTOR POSTCARD + VLLM-INSPIRED ANIMATED SHARE PILL BAR */}
              {slide === 10 && (
                <div className="summary-stage">
                  <div className="rise-card" style={{ width: '100%' }}>
                    <TiltPosterCard locale={locale}>
                      <CollectorCardSurface
                        profile={profile}
                        archetype={arch}
                        locale={locale}
                        layout={aspect}
                        hideRank={hideRank}
                        hideLines={hideLines}
                        interactiveLinks
                      />
                    </TiltPosterCard>
                  </div>

                  {/* Offscreen flat WYSIWYG clones for exact aspect / 3:4 XHS / 9:16 Moments capture */}
                  <div className="offscreen-export-host" aria-hidden="true">
                    <CollectorCardSurface
                      ref={exportLandscapeRef}
                      profile={profile}
                      archetype={arch}
                      locale={locale}
                      layout={aspect}
                      hideRank={hideRank}
                      hideLines={hideLines}
                      forExport
                    />
                    <CollectorCardSurface
                      ref={exportPortraitRef}
                      profile={profile}
                      archetype={arch}
                      locale={locale}
                      layout="portrait"
                      hideRank={hideRank}
                      hideLines={hideLines}
                      forExport
                    />
                    <CollectorCardSurface
                      ref={exportXhsRef}
                      profile={profile}
                      archetype={arch}
                      locale={locale}
                      layout="xiaohongshu"
                      hideRank={hideRank}
                      hideLines={hideLines}
                      forExport
                    />
                  </div>

                  {/* vLLM-inspired Animated Tactile Share Pill Bar */}
                  <div className="vllm-share-bar" data-export-hide="true">
                    <button
                      type="button"
                      className="share-pill pill-save rise"
                      style={{ '--i': 1 } as React.CSSProperties}
                      disabled={busyAction !== null}
                      onClick={() => runCardShare('save')}
                    >
                      <Download size={16} />
                      <span>
                        {busyAction === 'save'
                          ? '...'
                          : locale === 'zh'
                            ? '保存原图'
                            : 'Save'}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="share-pill pill-xhs rise"
                      style={{ '--i': 2 } as React.CSSProperties}
                      disabled={busyAction !== null}
                      onClick={() => runCardShare('xiaohongshu')}
                    >
                      <XiaohongshuLogo size={20} />
                      <span>
                        {busyAction === 'xiaohongshu'
                          ? '...'
                          : locale === 'zh'
                            ? '小红书'
                            : 'Xiaohongshu'}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="share-pill pill-wx rise"
                      style={{ '--i': 3 } as React.CSSProperties}
                      disabled={busyAction !== null}
                      onClick={() => runCardShare('wechat-friend')}
                    >
                      <WeChatLogo size={20} />
                      <span>
                        {busyAction === 'wechat-friend'
                          ? '...'
                          : locale === 'zh'
                            ? '微信好友'
                            : 'WeChat'}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="share-pill pill-moments rise"
                      style={{ '--i': 4 } as React.CSSProperties}
                      disabled={busyAction !== null}
                      onClick={() => runCardShare('wechat-moments')}
                    >
                      <WeChatMomentsLogo size={20} />
                      <span>
                        {busyAction === 'wechat-moments'
                          ? '...'
                          : locale === 'zh'
                            ? '朋友圈'
                            : 'Moments'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="slide-nav-footer" data-export-hide="true">
              <button
                type="button"
                className="slide-nav-btn"
                disabled={slide === 0}
                onClick={() => setSlide((s) => Math.max(0, s - 1))}
              >
                <ChevronLeft size={15} />
                <span>{locale === 'zh' ? '上一页' : 'Back'}</span>
              </button>

              <span className="slide-counter mono tabular">
                {slide + 1} / {TOTAL_SLIDES}
              </span>

              {slide < TOTAL_SLIDES - 1 ? (
                <button
                  type="button"
                  className="slide-nav-btn is-next"
                  onClick={() => setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1))}
                >
                  <span>
                    {slide === TOTAL_SLIDES - 2
                      ? locale === 'zh'
                        ? '查看年度纪念卡'
                        : 'Collector card'
                      : locale === 'zh'
                        ? '下一页'
                        : 'Next'}
                  </span>
                  <ChevronRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  className="slide-nav-btn is-next"
                  onClick={() => onSelectHandle(null)}
                >
                  <span>{locale === 'zh' ? '查询其他账号' : 'Lookup another'}</span>
                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>

          {/* LAYER 3: VLLM-STYLE IN-CARD ANIMATED SHOT / SHARE OVERLAY */}
          {shotOverlay && (
            <div
              className="shot-overlay"
              role="dialog"
              aria-modal="true"
              aria-label={shotOverlay.headline}
              onClick={() => setShotOverlay(null)}
            >
              <div className="shot-panel" onClick={(e) => e.stopPropagation()}>
                <div className="shot-head">
                  <div className="shot-head-title">
                    {shotOverlay.mode === 'xiaohongshu' && <XiaohongshuLogo size={22} />}
                    {shotOverlay.mode === 'wechat-friend' && <WeChatLogo size={22} />}
                    {shotOverlay.mode === 'wechat-moments' && <WeChatMomentsLogo size={22} />}
                    {(shotOverlay.mode === 'save' || shotOverlay.mode === 'slide') && (
                      <Check size={18} className="shot-check-icon" />
                    )}
                    <strong>{shotOverlay.headline}</strong>
                  </div>
                  <button
                    type="button"
                    className="share-close-btn"
                    aria-label="Close"
                    onClick={() => setShotOverlay(null)}
                  >
                    <X size={15} />
                  </button>
                </div>

                <p className="shot-sub">{shotOverlay.subline}</p>

                <div className="shot-preview-frame">
                  <img src={shotOverlay.dataUrl} alt={shotOverlay.headline} className="shot-preview-img" />
                </div>

                {shotOverlay.mode !== 'slide' && (
                  <div className="shot-privacy-row">
                    <label className="privacy-check">
                      <input
                        type="checkbox"
                        checked={hideRank}
                        onChange={() => handleTogglePrivacy('rank')}
                      />
                      <span>{locale === 'zh' ? '隐藏排位百分比' : 'Hide rank %'}</span>
                    </label>
                    <label className="privacy-check">
                      <input
                        type="checkbox"
                        checked={hideLines}
                        onChange={() => handleTogglePrivacy('lines')}
                      />
                      <span>{locale === 'zh' ? '隐藏代码行数' : 'Hide lines'}</span>
                    </label>
                  </div>
                )}

                {shotOverlay.mode === 'wechat-moments' && (
                  <div className="shot-moments-bar">
                    {(
                      [
                        { id: 'geek', label: '极客简洁' },
                        { id: 'grateful', label: '致谢伙伴' },
                        { id: 'humble', label: '轻量留念' },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        className={`style-chip ${momentsStyle === st.id ? 'active' : ''}`}
                        onClick={async () => {
                          setMomentsStyle(st.id);
                          await navigator.clipboard.writeText(momentsTexts[st.id]).catch(() => {});
                          showToast(`已复制「${st.label}」朋友圈配文`);
                        }}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                )}

                {toastMsg && (
                  <div className="shot-toast">
                    <Check size={14} />
                    <span>{toastMsg}</span>
                  </div>
                )}

                <div className="shot-actions">
                  {shotOverlay.mode === 'xiaohongshu' && (
                    <a
                      href={XHS_PUBLISH_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shot-btn-primary is-xhs"
                      onClick={() => {
                        navigator.clipboard.writeText(xhsCaption).catch(() => {});
                      }}
                    >
                      <span>{locale === 'zh' ? '前往小红书发布' : 'Continue to Xiaohongshu'}</span>
                      <ExternalLink size={14} />
                    </a>
                  )}

                  {shotOverlay.mode === 'xiaohongshu' && (
                    <button
                      type="button"
                      className="shot-btn-secondary"
                      onClick={async () => {
                        await navigator.clipboard.writeText(xhsCaption).catch(() => {});
                        showToast('小红书话题文案已重新复制');
                      }}
                    >
                      <Clipboard size={14} />
                      <span>{locale === 'zh' ? '复制文案' : 'Copy text'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="shot-btn-secondary"
                    onClick={() => {
                      triggerDataUrlDownload(shotOverlay.dataUrl, shotOverlay.filename);
                      showToast(locale === 'zh' ? '已再次保存 PNG 原图' : 'Downloaded PNG');
                    }}
                  >
                    <Download size={14} />
                    <span>{locale === 'zh' ? '重新下载 PNG' : 'Download PNG'}</span>
                  </button>

                  <button
                    type="button"
                    className="shot-btn-ghost"
                    onClick={() => setShotOverlay(null)}
                  >
                    {locale === 'zh' ? '关闭' : 'Close'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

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

import type { Locale } from './types';

export const MONTHS_ZH = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
export const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTHS_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const WEEKDAYS_ZH = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
export const WEEKDAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CATEGORY_LABELS: Record<string, { zh: string; en: string }> = {
  all: { zh: '全部节点', en: 'All highlights' },
  release: { zh: '版本发布', en: 'Releases' },
  ops: { zh: '算子与内核', en: 'Kernels & ops' },
  quant: { zh: '量化与稀疏', en: 'Quantization' },
  compilation: { zh: '编译与图下发', en: 'Compilation' },
  ecosystem: { zh: '生态与文档', en: 'Ecosystem' },
};

export const HARDWARE_HIGHLIGHTS = [
  {
    id: 'ascend950',
    titleZh: 'Ascend 950 (A5) 架构适配与低比特首发',
    titleEn: 'Ascend 950 (A5) architecture enablement and low-bit first launch',
    metricZh: '3.1.0 起支持自动硬件路由',
    metricEn: 'Automatic hardware routing since v3.1.0',
    pointsZh: [
      '在 MindIE SD 3.1.0 完成 Ascend 950 系列硬件自动识别与算子路由，并在 3.2.x 持续补齐 CANN 9.1 Tensor API 兼容。',
      '落地 quant_four_over_six_a5 6 阶段 AscendC 内核、Ascend 950 索引 RMSNorm、MXFP8/MXFP4 微缩放量化路径与 ARM 多版本 Torch A5 验证。',
      '年底上线 Vidu-S3 在 Ascend 950 上的完整推理部署指南与 Triton Spatial DistGN 支持。',
    ],
    pointsEn: [
      'Shipped automatic Ascend 950 detection and kernel routing in v3.1.0, followed by CANN 9.1 Tensor API alignment through v3.2.x.',
      'Landed the 6-stage quant_four_over_six_a5 AscendC kernel, indexed RMSNorm on 950, MXFP8/MXFP4 microscaling paths, and ARM multi-Torch A5 validation.',
      'Closed the year with the Vidu-S3 Ascend 950 deployment manual and Triton Spatial DistGN kernels.',
    ],
  },
  {
    id: 'a3',
    titleZh: 'Atlas 800I A3 SuperPoD 与多卡序列并行',
    titleEn: 'Atlas 800I A3 SuperPoD and multi-NPU sequence parallelism',
    metricZh: '支持 soc_version 256 与 USP 通信矩阵',
    metricEn: 'soc_version 256 and USP communication matrix',
    pointsZh: [
      '补齐 Atlas 800I A3 SuperPoD Server 9363 (soc_version 256) 设备探测与并行拓扑支持。',
      '完善 USP / CP / CFG 并行配置与中英文通信开销参考矩阵，覆盖 8 卡长视频序列切分场景。',
      '上线多实例权重共享内存与 Block/Layer 级 CPU Offload，缓解多卡多实例下的 HBM 峰值压力。',
    ],
    pointsEn: [
      'Added Atlas 800I A3 SuperPoD Server 9363 (soc_version 256) hardware detection and parallel topology support.',
      'Expanded USP, CP, and CFG parallelism guidance with a bilingual communication matrix targeting 8-NPU long-video sequence sharding.',
      'Delivered multi-instance shared weight memory and block/layer CPU offload to curb peak HBM pressure.',
    ],
  },
  {
    id: '910b',
    titleZh: 'Ascend 910B (A2) 融合算子与高频热路径打磨',
    titleEn: 'Ascend 910B (A2) fused kernels and hot-path refinement',
    metricZh: '2,940+ 次 csrc/ops 文件演进',
    metricEn: '2,940+ csrc/ops file updates in 2026',
    pointsZh: [
      '密集合入 AdaLayerNormV2、norm_rope_concat、mul_add、Eagle 门控 RMSNorm、split norm RoPE concat 等自研 AscendC 与 Triton 算子。',
      '深度修复 muls_add 非连续内存与 UB 溢出、AscendLaserAttention 变长 q != kv 序列支持及 BF16 SwiGLU 边界问题。',
      '新增 mindie_bench 算子基准套件，统一 FA、BSA、GMM、MM 的吞吐、带宽与历史回归报表。',
    ],
    pointsEn: [
      'Landed fused AscendC and Triton operators including AdaLayerNormV2, norm_rope_concat, mul_add, Eagle gated RMSNorm, and split norm RoPE concat.',
      'Hardened edge cases across muls_add non-contiguous UB bounds, AscendLaserAttention general q != kv lengths, and BF16 SwiGLU stability.',
      'Built the mindie_bench benchmarking suite to track FA, BSA, GMM, and MM throughput and regressions systematically.',
    ],
  },
  {
    id: 'quant_sparse',
    titleZh: '量化与稀疏注意力协同加速',
    titleEn: 'Co-designed low-bit quantization and sparse attention',
    metricZh: 'FP8 · MXFP8 · MXFP4 · W4A4 · BSA V2 · FlexAttention',
    metricEn: 'FP8, MXFP8, MXFP4, W4A4, BSA V2, and FlexAttention',
    pointsZh: [
      '从年初 FA Dynamic FP8 与 W4A4 公共框架起步，年中收口 FIA FP8 E4M3FN per-block 路径并落地 W8A8 MXFP8 MoE 与 MXFP4。',
      '稀疏注意力演进至 BSA V2（支持自动回退）、SLA AscendC 后端、block_causal_attention 与 FlexAttention NPU 预编译内核。',
      '发布 MXAttention 技术报告，并补齐量化配置 JSON Schema 校验与 INT4 权重非连续打包修复。',
    ],
    pointsEn: [
      'Progressed from FA Dynamic FP8 and W4A4 shared primitives to self-managed FIA FP8 E4M3FN per-block, W8A8 MXFP8 MoE, and MXFP4.',
      'Advanced sparse attention across BSA V2 with automatic fallback, SLA AscendC backend, block_causal_attention, and precompiled FlexAttention kernels.',
      'Published the MXAttention technical report and hardened quantization JSON schema checks and INT4 packing.',
    ],
  },
  {
    id: 'compile_eco',
    titleZh: '编译图下发、多 Torch 打包与 Agent Skills 生态',
    titleEn: 'Graph compilation, multi-Torch packaging, and Agent Skills',
    metricZh: 'PyTorch 2.7 - 2.13 单包覆盖 · 30+ 工程技能',
    metricEn: 'PyTorch 2.7 to 2.13 single wheel and 30+ engineering skills',
    pointsZh: [
      '落地 ACLGraph (NPUGraph) 静态图捕获与回放后端及 Inductor Pattern 自动融合，大幅削减 DiT 循环的 Host 调度开销。',
      '实现多版本 PyTorch (2.7 至 2.13) 单 Wheel 统一构建，降低跨框架集成门槛。',
      '沉淀面向昇腾扩散模型调优、算子开发、精度门禁与社区治理的仓库级 Agent Skills，并在 3.2.0 完成双语 Sphinx 文档升级。',
    ],
    pointsEn: [
      'Delivered the ACLGraph (NPUGraph) static capture/replay backend and Inductor pattern fusion to minimize DiT host launch overhead.',
      'Unified packaging into multi-Torch single wheels spanning PyTorch 2.7 through 2.13.',
      'Codified repository-native Agent Skills for Ascend diffusion tuning, kernel craft, accuracy gates, and bilingual Sphinx documentation.',
    ],
  },
];

export function formatNumber(n: number, locale: Locale): string {
  return n.toLocaleString(locale === 'zh' ? 'zh-CN' : 'en-US');
}

export function formatCompact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

export function getTimePersona(peakHour: number, nightCommits: number, total: number, locale: Locale): { title: string; note: string } {
  const nightRatio = nightCommits / Math.max(total, 1);
  if (nightRatio >= 0.35 || peakHour >= 22 || peakHour <= 4) {
    return locale === 'zh'
      ? { title: '夜间高频时段', note: `提交高峰集中在 ${peakHour}:00 前后，习惯在夜间完成代码合入。` }
      : { title: 'Late-night cadence', note: `Most active around ${peakHour}:00, shipping patches during quiet hours.` };
  }
  if (peakHour >= 6 && peakHour <= 11) {
    return locale === 'zh'
      ? { title: '上午高频时段', note: `提交高峰集中在 ${peakHour}:00 上午时段，推进节奏稳定。` }
      : { title: 'Morning cadence', note: `Peaking around ${peakHour}:00, setting a steady tempo early in the day.` };
  }
  if (peakHour >= 12 && peakHour <= 17) {
    return locale === 'zh'
      ? { title: '午后高频时段', note: `高频提交出现在 ${peakHour}:00 下午深耕时段，持续推进主干迭代。` }
      : { title: 'Afternoon cadence', note: `Delivering steady commits through the ${peakHour}:00 deep-work window.` };
  }
  return locale === 'zh'
    ? { title: '傍晚高频时段', note: `提交高峰集中在 ${peakHour}:00 傍晚时分，习惯将当日验证收口落盘。` }
    : { title: 'Evening cadence', note: `Peaking around ${peakHour}:00, wrapping daily runs into mainline commits.` };
}

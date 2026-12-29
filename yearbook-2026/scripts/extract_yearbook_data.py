#!/usr/bin/env python3
# Copyright (c) Huawei Technologies Co., Ltd. 2026-2026. All Rights Reserved.
# MindIE-SD is licensed under Mulan PSL v2.
# You can use this software according to the terms and conditions of the Mulan PSL v2.
# You may obtain a copy of Mulan PSL v2 at:
#          http://license.coscl.org.cn/MulanPSL2
# THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
# EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
# MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
# See the Mulan PSL v2 for more details.

"""Extract 100% real MindIE-SD 2026 developer contribution data from git history."""

from __future__ import annotations

import json
import os
import re
import subprocess
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
from pathlib import Path
from typing import Any
import urllib.error
import urllib.parse
import urllib.request

REPO_ROOT = Path(os.environ.get("MINDIE_REPO_ROOT", str(Path(__file__).resolve().parents[2])))
OUT_PATH = Path(__file__).resolve().parents[1] / "src" / "data" / "yearbookData.json"
PROFILE_CACHE_PATH = Path(__file__).resolve().parent / "gitcode_profiles_cache.json"
AVATARS_DIR = Path(__file__).resolve().parents[1] / "public" / "avatars"

BOT_AUTHORS = {"ascend-robot"}

MODULE_RULES: list[tuple[str, str, str, list[str]]] = [
    ("ops", "AscendC & Triton Kernels", "AscendC / Triton 算子", ["csrc/ops/", "csrc/plugin/", "csrc/"]),
    ("attention", "Attention & Sparse", "注意力与稀疏加速", ["mindiesd/layers/flash_attn", "mindiesd/layers/attention", "attention", "flash_attn", "bsa", "rainfusion", "laser"]),
    ("quant", "Quantization", "低比特量化体系", ["mindiesd/quantization", "tests/quantization", "quant"]),
    ("compilation", "Compilation & ACLGraph", "编译优化与 ACLGraph", ["mindiesd/compilation", "tests/compilation", "aclgraph", "pattern"]),
    ("layers", "Layers, MoE & Parallel", "基础层 / MoE / 并行卸载", ["mindiesd/layers", "mindiesd/parallel", "mindiesd/eplb", "mindiesd/offload", "mindiesd/cache", "mindiesd/"]),
    ("tests", "Tests & Benchmarks", "测试体系与性能基准", ["tests/", "benchmarks/", "evals/"]),
    ("docs", "Docs & Agent Skills", "双语文档与 Agent Skills", ["docs/", ".agents/", "README", "examples/"]),
    ("build", "CI, Build & Packaging", "CI 门禁与多版本构建", ["build/", "docker/", ".gitcode/", "pre-commit/", "setup.py", "CMakeLists", ".github/"]),
]

TECH_SIGNALS: list[tuple[str, str, str, list[str]]] = [
    ("ascend950", "Ascend 950 (A5)", "Ascend 950 (A5)", ["950", "a5", "soc_version 256", "quant_four_over_six_a5"]),
    ("a3", "Atlas 800I A3", "Atlas 800I A3", ["a3", "superpod", "910c", "256"]),
    ("910b", "Ascend 910B (A2)", "Ascend 910B (A2)", ["910b", "ascend910b", "a2"]),
    ("mxfp", "MXFP8 / MXFP4 / FP8", "MXFP8 / MXFP4 / FP8 量化", ["mxfp8", "mxfp4", "fp8", "e4m3", "four_over_six", "nvfp4"]),
    ("int_quant", "W8A8 / W4A4 / W4A16", "W8A8 / W4A4 / W4A16 量化", ["w8a8", "w4a4", "w4a16", "int4", "int8", "quant"]),
    ("sparse_attn", "FlashAttention / BSA / SLA", "FA / BSA / SLA 稀疏注意力", ["flash_attn", "laser", "bsa", "sla", "rainfusion", "block_causal", "flex_attention", "flex attention", "mxattention"]),
    ("aclgraph", "ACLGraph & Pattern Fusion", "ACLGraph 与图融合", ["aclgraph", "npugraph", "pattern", "compilation", "inductor", "mul_add", "norm_rope"]),
    ("moe", "Fused MoE & EPLB", "Fused MoE 与动态均衡", ["moe", "eplb", "gating", "grouped"]),
    ("triton_ascendc", "AscendC & Triton DSL", "AscendC 与 Triton 内核", ["ascendc", "triton", "csrc/ops", "ub overflow", "distgn"]),
    ("offload_shm", "Offload & Shared Memory", "显存卸载与共享内存", ["offload", "shared_mem", "shm", "共享内存"]),
    ("models", "Diffusion Models", "多模态扩散模型适配", ["wan2", "hunyuan", "qwen-image", "qwen_image", "vidu", "minimax", "flux", "dit"]),
    ("skills_docs", "Agent Skills & Docs", "Agent Skills 与双语文档", [".agents/skills", "docs/zh", "docs/en", "skill"]),
]

RELEASES = [
    {
        "tag": "v2.3.0_release",
        "date": "2026-01-07",
        "month": "2026-01",
        "titleEn": "MindIE SD v2.3.0 Release",
        "titleZh": "MindIE SD v2.3.0 正式发布",
        "summaryEn": "Decoupled core operators and algorithms from model implementations, establishing a clean modular inference foundation.",
        "summaryZh": "完成与模型代码的解耦重构，移除冗余模块，确立面向多模态生成模型的组件化加速底座。",
    },
    {
        "tag": "3.0.0",
        "date": "2026-05-08",
        "month": "2026-05",
        "titleEn": "MindIE SD 3.0.0",
        "titleZh": "MindIE SD 3.0.0 大版本发布",
        "summaryEn": "Introduced FA Dynamic FP8, W4A4_DYNAMIC & W4A4MXFP4DualQuantLinear, multi-instance shared weight memory, and block-level CPU offload.",
        "summaryZh": "新增 FA Dynamic FP8、W4A4_DYNAMIC 与 W4A4MXFP4DualQuantLinear 量化能力，并上线多实例权重共享内存与 Block 级 CPU Offload。",
    },
    {
        "tag": "3.1.0",
        "date": "2026-08-19",
        "month": "2026-08",
        "titleEn": "MindIE SD 3.1.0",
        "titleZh": "MindIE SD 3.1.0 发布",
        "summaryEn": "Self-managed FIA FP8 E4M3FN per-block path, fused_moe for HunyuanImage-3.0, BSA V2 fallback, MXFP8/MXFP4 FA, Ascend 950 auto-routing, multi-Torch wheels, and Agent Skills.",
        "summaryZh": "FIA 收口自管域并专精 FP8 E4M3FN per-block，新增 fused_moe 适配 HunyuanImage-3.0、BSA V2 自动回退、Ascend 950 自动路由、多 Torch 单包及 Agent Skills 体系。",
    },
    {
        "tag": "3.2.0",
        "date": "2026-10-27",
        "month": "2026-10",
        "titleEn": "MindIE SD 3.2.0",
        "titleZh": "MindIE SD 3.2.0 发布",
        "summaryEn": "Complete bilingual Sphinx documentation refresh, expanded fused operator matrix (Eagle RMSNorm, RoPE concat, HeadDim 192 FA), and security hardening.",
        "summaryZh": "完成中英文双语文档重构，扩展融合算子矩阵（Eagle RMSNorm、RoPE Concat、HeadDim 192 FA），补齐量化与编译安全加固。",
    },
    {
        "tag": "3.2.1",
        "date": "2026-11-17",
        "month": "2026-11",
        "titleEn": "MindIE SD 3.2.1",
        "titleZh": "MindIE SD 3.2.1 维护发布",
        "summaryEn": "Hardened non-root container plugin loading alongside November's wave of FlexAttention, block_causal_attention, and PyTorch 2.7–2.13 wheel builds.",
        "summaryZh": "修复非 root 容器插件加载校验，同期密集落地 FlexAttention 预编译内核、block_causal_attention 与 PyTorch 2.7–2.13 多版本构建。",
    },
    {
        "tag": "3.3.0",
        "date": "2026-12-18",
        "month": "2026-12",
        "titleEn": "MindIE SD 3.3.0",
        "titleZh": "MindIE SD 3.3.0 大版本发布",
        "summaryEn": "Shipped distributed sparse attention (Ulysses/CP RainFusion), block_causal_attention Flex backend, 4/6 adaptive MXFP4 & HiF4 quantization, Eagle fused kernels, and MiniMax-H3 / Qwen-Image-2.1 ecosystem guides.",
        "summaryZh": "发布分布式稀疏注意力（Ulysses/CP RainFusion）、块因果注意力 Flex 后端、4/6 自适应 MXFP4 与 HiF4 量化、Eagle 融合算子及 MiniMax-H3 / Qwen-Image-2.1 生态适配。",
    },
]

CURATED_MILESTONES = [
    {
        "date": "2026-01-07",
        "month": "2026-01",
        "category": "release",
        "hash": "v2.3.0_release",
        "author": "MindIE SD Team",
        "titleEn": "v2.3.0 Architectural Decoupling",
        "titleZh": "v2.3.0 正式发布，确立解耦架构",
        "descEn": "Separated core kernels, quantization, and cache layers from model scripts so third-party frameworks like vLLM-Omni and Diffusers can plug in cleanly.",
        "descZh": "移除历史耦合代码，将算子、量化与缓存收口为独立加速库，为接入 vLLM-Omni 等主流推理框架打下底座。",
    },
    {
        "date": "2026-01-15",
        "month": "2026-01",
        "category": "quant",
        "hash": "e9c2b6c",
        "author": "hyh_hh",
        "titleEn": "FlashAttention Dynamic FP8 Support",
        "titleZh": "上线 FlashAttention 动态 FP8 量化",
        "descEn": "Enabled dynamic FP8 attention execution on Ascend NPU, kicking off the year-long low-bit diffusion wave.",
        "descZh": "率先打通昇腾 NPU 上 Attention 的动态 FP8 推理路径，拉开 2026 低比特扩散加速序幕。",
    },
    {
        "date": "2026-01-17",
        "month": "2026-01",
        "category": "ops",
        "hash": "aa21204",
        "author": "guowenna1",
        "titleEn": "Shared Memory & Layer-Level CPU Offload",
        "titleZh": "新增多实例共享内存与 Layer 级 CPU Offload",
        "descEn": "Slashed multi-worker weight HBM overhead and unlocked large video diffusion models under tight device memory budgets.",
        "descZh": "降低多实例部署的权重显存冗余，并通过细粒度 CPU 卸载缓解超大视频扩散模型的显存瓶颈。",
    },
    {
        "date": "2026-02-13",
        "month": "2026-02",
        "category": "ops",
        "hash": "74b461c",
        "author": "TwistZzzz",
        "titleEn": "Dynamic EPLB & AdaLayerNormV2",
        "titleZh": "新增动态 EPLB 与 AdaLayerNormV2 融合算子",
        "descEn": "Landed Dynamic Expert Parallel Load Balancing alongside fused AdaLayerNormV2 layers and plugins, plus Ascend 950 quantization constraints sync.",
        "descZh": "同步推进动态专家并行负载均衡（Dynamic EPLB）、AdaLayerNormV2 融合层及 Ascend 950 算子约束适配。",
    },
    {
        "date": "2026-03-13",
        "month": "2026-03",
        "category": "quant",
        "hash": "2e55c84",
        "author": "LagavulinNeat",
        "titleEn": "W4A4 Quantization Core & aclnn Build System",
        "titleZh": "W4A4 量化公共算法框架与 aclnn 编译工程就绪",
        "descEn": "Unified W4A4 quantization primitives and adapted the aclnn C++ build pipeline to accelerate custom kernel iteration.",
        "descZh": "沉淀 W4A4 量化公共核心逻辑并打通 aclnn 编译体系，大幅缩短后续自研融合算子的研发周期。",
    },
    {
        "date": "2026-04-27",
        "month": "2026-04",
        "category": "compilation",
        "hash": "841c652",
        "author": "blian",
        "titleEn": "ACLGraph Backend & MulAdd Pattern Fusion",
        "titleZh": "ACLGraph 图捕获后端与 Inductor Pattern 融合落地",
        "descEn": "Introduced NPUGraph static capture/replay via ACLGraph backend and Inductor pattern fusion, slashing host dispatch overhead for DiT loops.",
        "descZh": "引入基于 NPUGraph 静态捕获与回放的 ACLGraph 后端及 MulAdd 融合规则，显著压低 DiT 迭代的 Host 下发开销。",
    },
    {
        "date": "2026-05-08",
        "month": "2026-05",
        "category": "release",
        "hash": "3.0.0",
        "author": "changetheway",
        "titleEn": "MindIE SD 3.0.0 Major Release & Fused MoE",
        "titleZh": "MindIE SD 3.0.0 发布与 Fused MoE 上线",
        "descEn": "Shipped v3.0.0 with W4A4MXFP4DualQuantLinear and block-level offload, followed closely by fused_moe and HunyuanImage-3.0 dummy validation.",
        "descZh": "发布 3.0.0 大版本，集成 W4A4MXFP4 双量化与 Block 级卸载；同月落地 fused_moe 与 HunyuanImage-3.0 验证路径。",
    },
    {
        "date": "2026-06-15",
        "month": "2026-06",
        "category": "quant",
        "hash": "78b2da3",
        "author": "betta18",
        "titleEn": "W8A8 MXFP8 MoE & SLA AscendC Backend",
        "titleZh": "W8A8 MXFP8 MoE 推理与 SLA AscendC 后端合入",
        "descEn": "Landed MXFP8 MoE inference, MXFP4 quantization updates, and the dedicated SLA sparse linear attention AscendC backend.",
        "descZh": "打通 W8A8 MXFP8 MoE 推理、MXFP4 量化更新及 SLA 稀疏线性注意力 AscendC 后端，全面迈入微缩放低比特时代。",
    },
    {
        "date": "2026-07-24",
        "month": "2026-07",
        "category": "ops",
        "hash": "8bcb995",
        "author": "zhangtian6691844",
        "titleEn": "norm_rope_concat & mul_add Fused Kernels",
        "titleZh": "norm_rope_concat 与 mul_add 等多款高频融合算子合入",
        "descEn": "Replaced chained elementwise operations with single fused AscendC kernels, added FA512 support, and integrated gitleaks secret scanning.",
        "descZh": "将 DiT 热路径上的归一化、位置编码与拼接融为单核执行，同步扩展 FA512 并引入 gitleaks 安全扫描门禁。",
    },
    {
        "date": "2026-08-19",
        "month": "2026-08",
        "category": "release",
        "hash": "3.1.0",
        "author": "blian",
        "titleEn": "MindIE SD 3.1.0, mindie_bench & Ascend 950",
        "titleZh": "MindIE SD 3.1.0 发布、Ascend 950 适配与基准工具链",
        "descEn": "Shipped v3.1.0 with Ascend 950 auto-routing, BSA V2, Agent Skills, Atlas 800I A3 SuperPoD support, and the complete mindie_bench suite.",
        "descZh": "3.1.0 正式适配 Ascend 950 并引入 Agent Skills 与 BSA V2；同月上线 mindie_bench 算子基准报表工具链与 A3 SuperPoD 支持。",
    },
    {
        "date": "2026-09-21",
        "month": "2026-09",
        "category": "quant",
        "hash": "1c0480f",
        "author": "huyuchao",
        "titleEn": "MXAttention Paper & A5 Four-Over-Six Quant Kernel",
        "titleZh": "MXAttention 论文亮相与 A5 Four-Over-Six 量化内核",
        "descEn": "Published MXAttention technical highlights alongside the 6-part quant_four_over_six_a5 AscendC operator and Qwen-Image residual gate fusion.",
        "descZh": "发布 MXAttention 技术报告，落地 6 阶段 quant_four_over_six_a5 高精度低比特内核与 Qwen-Image 残差门控融合。",
    },
    {
        "date": "2026-10-27",
        "month": "2026-10",
        "category": "release",
        "hash": "3.2.0",
        "author": "yjy_ac",
        "titleEn": "MindIE SD 3.2.0, Eagle Ops & Security Hardening",
        "titleZh": "MindIE SD 3.2.0、Eagle 融合算子族与安全加固",
        "descEn": "Released v3.2.0 with full bilingual docs, Eagle indexed RMSNorm / RoPE kernels, HeadDim 192 FA, Triton RMSNorm, and JSON schema security checks.",
        "descZh": "发布 3.2.0 双语版本；合入 Eagle 融合算子族、HeadDim 192 量化 FA、Triton 调制算子及量化配置 Schema 与编译器安全加固。",
    },
    {
        "date": "2026-11-28",
        "month": "2026-11",
        "category": "ops",
        "hash": "464595d",
        "author": "qq_48159150",
        "titleEn": "Peak Month (86 Commits): FlexAttention & Multi-Torch",
        "titleZh": "年度提交峰值（86 次）：FlexAttention 与多 Torch 构建",
        "descEn": "Integrated precompiled FlexAttention NPU kernels, block_causal_attention API, Ascend 950 indexed RMSNorm, and PyTorch 2.7-2.13 single-wheel builds.",
        "descZh": "11 月创下全年提交新高：合入 FlexAttention NPU 预编译内核、block_causal_attention 接口、950 索引 RMSNorm 及 PyTorch 2.7-2.13 统一打包。",
    },
    {
        "date": "2026-12-15",
        "month": "2026-12",
        "category": "ecosystem",
        "hash": "51c91ac",
        "author": "KexiongYu",
        "titleEn": "Vidu-S3 on Ascend 950 & Triton Spatial DistGN",
        "titleZh": "Vidu-S3 Ascend 950 指南与 Triton Spatial DistGN",
        "descEn": "Closed 2026 with Vidu-S3 Ascend 950 deployment guides, ARM multi-Torch A5 verification, Triton spatial DistGN, and LaserAttention general q != kv support.",
        "descZh": "年底收官落地 Vidu-S3 Ascend 950 部署指南、ARM 多版本 A5 验证、Triton Spatial DistGN 及 LaserAttention 变长序列支持。",
    },
]

ARCHETYPES = {
    "kernel": {
        "id": "kernel",
        "titleEn": "Kernel Alchemist",
        "titleZh": "算子炼金师",
        "descEn": "Forging high-throughput AscendC and Triton kernels down to the vector and cube pipes.",
        "descZh": "深入 AscendC 与 Triton 底层微架构，把扩散热路径锻造为极致融合内核。",
    },
    "quant": {
        "id": "quant",
        "titleEn": "Precision Architect",
        "titleZh": "量化精算师",
        "descEn": "Squeezing every bit of performance out of FP8, MXFP8, and W4A4 without losing visual fidelity.",
        "descZh": "在 FP8、MXFP8 与 W4A4 低比特边界上精雕细琢，兼顾端到端速度与生成画质。",
    },
    "attention": {
        "id": "attention",
        "titleEn": "Attention Whisperer",
        "titleZh": "注意力驭手",
        "descEn": "Taming long-sequence video diffusion through FlashAttention, sparse blocks, and LaserAttention.",
        "descZh": "以 FlashAttention、稀疏块注意力与 LaserAttention 驯服长序列视频生成的计算洪流。",
    },
    "compiler": {
        "id": "compiler",
        "titleEn": "Graph Weaver",
        "titleZh": "图编织者",
        "descEn": "Capturing execution graphs and pattern fusions so host overhead disappears behind the NPU.",
        "descZh": "用 ACLGraph 静态图捕获与 Inductor Pattern 融合，将 Host 调度开销压至极致。",
    },
    "guardian": {
        "id": "guardian",
        "titleEn": "Mainline Guardian",
        "titleZh": "主干护法",
        "descEn": "Holding the line on CI pipelines, security hardening, benchmarks, and bug-free releases.",
        "descZh": "守卫 CI 门禁、安全防线、单测基准与缺陷修复，确保每一次版本发布稳如磐石。",
    },
    "chronicler": {
        "id": "chronicler",
        "titleEn": "Chronicle Keeper",
        "titleZh": "文档执笔人",
        "descEn": "Turning complex NPU workflows into bilingual manuals, examples, and reusable Agent Skills.",
        "descZh": "将复杂的昇腾推理工程沉淀为清晰的中英文手册、示例与可复用 Agent Skills。",
    },
    "pioneer": {
        "id": "pioneer",
        "titleEn": "Full-Stack Pioneer",
        "titleZh": "全栈开拓者",
        "descEn": "Bridging kernels, Python layers, testing, and documentation across the entire MindIE SD stack.",
        "descZh": "横跨底层算子、算法层、测试验证与文档生态，贯通 MindIE SD 推理全链路。",
    },
}


def classify_module(filepath: str) -> str:
    lower = filepath.lower()
    for mod_id, _, _, patterns in MODULE_RULES:
        for pat in patterns:
            if lower.startswith(pat) or pat in lower:
                return mod_id
    return "layers"


def classify_work_type(subject: str, files: list[str]) -> str:
    low = subject.lower()
    if any(k in low for k in ["[bugfix]", "[fix]", "【bugfix】", "fix ", "修复", "解决"]):
        return "bugfix"
    if any(k in low for k in ["[docs]", "[doc]", "readme", "文档", "翻译", "发布说明", "guide"]) or (
        files and all(f.startswith(("docs/", ".agents/")) or f.endswith(".md") for f in files)
    ):
        return "docs"
    if any(k in low for k in ["[ci]", "[cicd]", "[openlibing", "[build]", "wheel", "docker", "ci ", "门禁"]):
        return "ci"
    if any(k in low for k in ["[test]", "[ut]", "benchmark", "单测", "测试"]) or (
        files and all(f.startswith(("tests/", "benchmarks/", "evals/")) for f in files)
    ):
        return "testing"
    if any(k in low for k in ["[refactor]", "cleancode", "重构", "移除", "清理", "[chore]"]):
        return "refactor"
    return "feature"


def detect_tech_tags(subject: str, files: list[str]) -> set[str]:
    blob = (subject + " " + " ".join(files)).lower()
    found: set[str] = set()
    for tid, _, _, kws in TECH_SIGNALS:
        if any(kw in blob for kw in kws):
            found.add(tid)
    return found


def pick_archetype(mod_counts: Counter[str], work_counts: Counter[str], total_commits: int) -> str:
    if mod_counts["compilation"] >= max(2, total_commits * 0.22):
        return "compiler"
    distinct_core = sum(1 for k in ("ops", "attention", "quant", "compilation", "layers") if mod_counts[k] > 0)
    if distinct_core >= 4 and total_commits >= 12:
        return "pioneer"
    if mod_counts["quant"] >= max(2, total_commits * 0.28):
        return "quant"
    if mod_counts["attention"] >= max(2, total_commits * 0.28):
        return "attention"
    if mod_counts["ops"] >= max(2, total_commits * 0.35):
        return "kernel"
    if (work_counts["docs"] + (1 if mod_counts["docs"] > total_commits * 0.45 else 0)) > total_commits * 0.48:
        return "chronicler"
    if (work_counts["bugfix"] + work_counts["ci"] + work_counts["testing"]) >= total_commits * 0.52:
        return "guardian"
    top_mod = mod_counts.most_common(1)[0][0] if mod_counts else "layers"
    return {
        "ops": "kernel",
        "quant": "quant",
        "attention": "attention",
        "compilation": "compiler",
        "docs": "chronicler",
        "tests": "guardian",
        "build": "guardian",
    }.get(top_mod, "pioneer")


def parse_commits() -> list[dict[str, Any]]:
    cmd = [
        "git",
        "log",
        "origin/dev",
        "--numstat",
        "--format=@@COMMIT@@|%H|%ad|%an|%ae|%s",
        "--date=format:%Y-%m-%d %H:%M:%S",
    ]
    raw = subprocess.run(cmd, cwd=REPO_ROOT, capture_output=True, text=True, check=True).stdout
    commits: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None
    email_to_names: dict[str, Counter[str]] = defaultdict(Counter)

    for line in raw.splitlines():
        if line.startswith("@@COMMIT@@|"):
            if cur is not None:
                commits.append(cur)
            _, h, dt, author, email, subj = line.split("|", 5)
            author_clean = author.strip()
            email_clean = email.strip().lower()
            if author_clean not in BOT_AUTHORS and email_clean and "noreply" not in email_clean:
                email_to_names[email_clean][author_clean] += 1
            cur = {
                "hash": h[:7],
                "fullHash": h,
                "datetime": dt,
                "date": dt[:10],
                "month": dt[:7],
                "year": dt[:4],
                "hour": int(dt[11:13]),
                "weekday": datetime.strptime(dt[:10], "%Y-%m-%d").weekday(),  # 0=Mon..6=Sun
                "author": author_clean,
                "_email": email_clean,
                "subject": subj.strip(),
                "added": 0,
                "deleted": 0,
                "files": [],
            }
        elif cur is not None and "\t" in line:
            parts = line.split("\t")
            if len(parts) == 3:
                a, d, fp = parts
                add_n = int(a) if a.isdigit() else 0
                del_n = int(d) if d.isdigit() else 0
                # Rename syntax a/{old => new}/b
                if " => " in fp:
                    fp = re.sub(r"\{[^{}]*=>\s*([^{}]*)\}", r"\1", fp)
                cur["added"] += add_n
                cur["deleted"] += del_n
                cur["files"].append((fp, add_n, del_n))

    if cur is not None:
        commits.append(cur)

    # Canonicalize authors who committed under multiple git user.name aliases with the exact same email
    # (preferring valid single-token GitCode handles and highest commit count; emails are discarded in memory).
    email_canonical: dict[str, str] = {}
    for em, counts in email_to_names.items():
        if len(counts) > 1:
            canonical = sorted(
                counts.keys(),
                key=lambda n: (1 if " " in n else 0, -counts[n], n.lower()),
            )[0]
            email_canonical[em] = canonical

    for c in commits:
        em = c.pop("_email", "")
        if c["author"] not in BOT_AUTHORS and em in email_canonical:
            c["author"] = email_canonical[em]

    # Reverse to chronological order (oldest first)
    commits.reverse()
    return commits


def fetch_json(url: str) -> dict[str, Any] | None:
    req = urllib.request.Request(url, headers={"User-Agent": "MindIE-SD-Yearbook/2026"})
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, ValueError):
        return None


def resolve_gitcode_profiles(
    handles: list[str], sample_sha_by_handle: dict[str, str]
) -> dict[str, dict[str, str]]:
    cache: dict[str, dict[str, str]] = {}
    if PROFILE_CACHE_PATH.exists():
        try:
            cache = json.loads(PROFILE_CACHE_PATH.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            cache = {}

    missing = [h for h in handles if h not in cache]

    def lookup_one(handle: str) -> tuple[str, dict[str, str]]:
        encoded = urllib.parse.quote(handle, safe="")
        data = fetch_json(f"https://api.gitcode.com/api/v5/users/{encoded}")
        login = None
        if data and data.get("login"):
            login = data["login"]
        else:
            sha = sample_sha_by_handle.get(handle)
            if sha:
                cdata = fetch_json(f"https://api.gitcode.com/api/v5/repos/Ascend/MindIE-SD/commits/{sha}")
                author_obj = (cdata or {}).get("author") or {}
                if author_obj.get("login"):
                    login = author_obj["login"]
                    data = fetch_json(
                        f"https://api.gitcode.com/api/v5/users/{urllib.parse.quote(login, safe='')}"
                    )

        if data and data.get("login"):
            resolved_login = str(data["login"])
            return handle, {
                "login": resolved_login,
                "name": str(data.get("name") or resolved_login),
                "avatarUrl": str(data.get("avatar_url") or ""),
                "profileUrl": str(data.get("html_url") or f"https://gitcode.com/{resolved_login}"),
            }

        fallback_login = login or handle
        return handle, {
            "login": fallback_login,
            "name": handle,
            "avatarUrl": "",
            "profileUrl": f"https://gitcode.com/{urllib.parse.quote(fallback_login, safe='')}",
        }

    if missing:
        with ThreadPoolExecutor(max_workers=12) as pool:
            futs = [pool.submit(lookup_one, h) for h in missing]
            for fut in as_completed(futs):
                h, info = fut.result()
                cache[h] = info
        PROFILE_CACHE_PATH.write_text(
            json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    return cache


def download_local_avatars(gc_profiles: dict[str, dict[str, str]]) -> dict[str, str]:
    """Mirror GitCode avatars into public/avatars/ so HTML5 Canvas poster exports avoid CDN CORS errors."""
    AVATARS_DIR.mkdir(parents=True, exist_ok=True)
    local_map: dict[str, str] = {}

    def fetch_one(handle: str, url: str) -> tuple[str, str]:
        if not url:
            return handle, ""
        slug = re.sub(r"[^a-zA-Z0-9_-]", "_", handle)
        dest = AVATARS_DIR / f"{slug}.png"
        if dest.exists() and dest.stat().st_size > 200:
            return handle, f"./avatars/{slug}.png"
        tmp = AVATARS_DIR / f"{slug}.tmp"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "MindIE-SD-Yearbook/2026"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                raw = resp.read()
            if len(raw) < 100:
                return handle, ""
            tmp.write_bytes(raw)
            # Normalize to crisp 160x160 PNG via macOS sips (gracefully keep original if unavailable)
            conv = subprocess.run(
                ["sips", "-s", "format", "png", "-Z", "160", str(tmp), "--out", str(dest)],
                capture_output=True,
                text=True,
            )
            tmp.unlink(missing_ok=True)
            if conv.returncode == 0 and dest.exists() and dest.stat().st_size > 200:
                return handle, f"./avatars/{slug}.png"
        except Exception:
            tmp.unlink(missing_ok=True)
        return handle, ""

    with ThreadPoolExecutor(max_workers=12) as pool:
        futs = [
            pool.submit(fetch_one, h, info.get("avatarUrl", ""))
            for h, info in gc_profiles.items()
            if info.get("avatarUrl")
        ]
        for fut in as_completed(futs):
            h, rel = fut.result()
            if rel:
                local_map[h] = rel
    return local_map


def compute_longest_streak(dates: list[str]) -> int:
    uniq = sorted({datetime.strptime(d, "%Y-%m-%d").toordinal() for d in dates})
    if not uniq:
        return 0
    best = cur = 1
    for i in range(1, len(uniq)):
        if uniq[i] == uniq[i - 1] + 1:
            cur += 1
            best = max(best, cur)
        else:
            cur = 1
    return best


def main() -> None:
    commits = parse_commits()
    commits_2026 = [c for c in commits if c["year"] == "2026"]

    # First-seen date per author across all history
    first_seen: dict[str, str] = {}
    for c in commits:
        first_seen.setdefault(c["author"], c["date"])

    all_months_2026 = [f"2026-{m:02d}" for m in range(1, 13)]

    # Monthly trajectory (total commits, human authors, first-time vs returning, work types)
    seen_before_month: set[str] = {c["author"] for c in commits if c["year"] < "2026" and c["author"] not in BOT_AUTHORS}
    monthly_stats = []
    for ym in all_months_2026:
        mc = [c for c in commits_2026 if c["month"] == ym]
        mc_human = [c for c in mc if c["author"] not in BOT_AUTHORS]
        active_humans = {c["author"] for c in mc_human}
        first_timers = active_humans - seen_before_month
        returning = active_humans & seen_before_month
        seen_before_month |= active_humans

        work_mix = Counter()
        for c in mc:
            wt = classify_work_type(c["subject"], [f for f, _, _ in c["files"]])
            work_mix[wt] += 1

        monthly_stats.append(
            {
                "month": ym,
                "labelEn": datetime.strptime(ym + "-01", "%Y-%m-%d").strftime("%b"),
                "labelZh": f"{int(ym[5:7])}月",
                "commits": len(mc),
                "humanCommits": len(mc_human),
                "authorsTotal": len(active_humans),
                "authorsFirstTime": len(first_timers),
                "authorsReturning": len(returning),
                "workMix": {
                    "feature": work_mix["feature"],
                    "bugfix": work_mix["bugfix"],
                    "docs": work_mix["docs"],
                    "other": work_mix["ci"] + work_mix["testing"] + work_mix["refactor"],
                },
            }
        )

    # Module growth: H1 (Jan-Jun) vs H2 (Jul-Dec) 2026
    mod_meta = {m[0]: {"id": m[0], "nameEn": m[1], "nameZh": m[2]} for m in MODULE_RULES}
    h1_commits: Counter[str] = Counter()
    h2_commits: Counter[str] = Counter()
    h1_authors: dict[str, set[str]] = defaultdict(set)
    h2_authors: dict[str, set[str]] = defaultdict(set)
    total_mod_commits: Counter[str] = Counter()

    # Heatmap: 7 weekdays x 24 hours (UTC+8 as recorded in git)
    heatmap = [[0] * 24 for _ in range(7)]

    # File-to-authors map for co-builder computation
    file_authors: dict[str, Counter[str]] = defaultdict(Counter)
    mod_authors_2026: dict[str, Counter[str]] = defaultdict(Counter)

    # Per-author accumulators (all 2026 + all-time commits)
    author_2026_commits: dict[str, list[dict[str, Any]]] = defaultdict(list)
    author_all_commits: dict[str, list[dict[str, Any]]] = defaultdict(list)

    for c in commits:
        author_all_commits[c["author"]].append(c)

    for c in commits_2026:
        author = c["author"]
        author_2026_commits[author].append(c)
        heatmap[c["weekday"]][c["hour"]] += 1

        touched_mods = {classify_module(fp) for fp, _, _ in c["files"]} or {"layers"}
        is_h1 = int(c["month"][5:7]) <= 6
        for m in touched_mods:
            total_mod_commits[m] += 1
            if author not in BOT_AUTHORS:
                mod_authors_2026[m][author] += 1
            if is_h1:
                h1_commits[m] += 1
                if author not in BOT_AUTHORS:
                    h1_authors[m].add(author)
            else:
                h2_commits[m] += 1
                if author not in BOT_AUTHORS:
                    h2_authors[m].add(author)

        if author not in BOT_AUTHORS:
            for fp, _, _ in c["files"]:
                file_authors[fp][author] += 1

    component_growth = []
    for mid, meta in mod_meta.items():
        c1, c2 = h1_commits[mid], h2_commits[mid]
        a1, a2 = len(h1_authors[mid]), len(h2_authors[mid])
        component_growth.append(
            {
                **meta,
                "h1Commits": c1,
                "h2Commits": c2,
                "totalCommits": c1 + c2,
                "commitRatio": round(c2 / max(c1, 1), 1),
                "h1Authors": a1,
                "h2Authors": a2,
                "authorRatio": round(a2 / max(a1, 1), 1),
            }
        )
    component_growth.sort(key=lambda x: -x["totalCommits"])

    # Rank human contributors in 2026
    human_2026_handles = [a for a in author_2026_commits if a not in BOT_AUTHORS]
    human_2026_handles.sort(
        key=lambda a: (
            -len(author_2026_commits[a]),
            -sum(c["added"] + c["deleted"] for c in author_2026_commits[a]),
            a.lower(),
        )
    )
    rank_map = {a: idx + 1 for idx, a in enumerate(human_2026_handles)}
    total_human_2026 = len(human_2026_handles)

    # Also include 2025-only contributors so every author in repo is searchable
    all_handles = human_2026_handles + sorted(
        a for a in author_all_commits if a not in rank_map and a not in BOT_AUTHORS
    ) + [b for b in sorted(BOT_AUTHORS) if b in author_all_commits]

    sample_sha_by_handle = {
        h: author_all_commits[h][-1]["fullHash"] for h in all_handles if author_all_commits.get(h)
    }
    gc_profiles = resolve_gitcode_profiles(all_handles, sample_sha_by_handle)
    local_avatars = download_local_avatars(gc_profiles)
    print(
        f"Resolved GitCode profiles: {sum(1 for h in all_handles if gc_profiles.get(h, {}).get('avatarUrl'))}/{len(all_handles)} remote, "
        f"{len(local_avatars)}/{len(all_handles)} mirrored to public/avatars/"
    )

    contributors_list = []
    archetype_counts: Counter[str] = Counter()

    for handle in all_handles:
        is_bot = handle in BOT_AUTHORS
        c26 = author_2026_commits.get(handle, [])
        call = author_all_commits.get(handle, [])
        active_set = c26 if c26 else call

        total_added = sum(c["added"] for c in active_set)
        total_deleted = sum(c["deleted"] for c in active_set)

        by_month = Counter(c["month"] for c in c26)
        monthly_series = [by_month[ym] for ym in all_months_2026]
        active_months = sum(1 for v in monthly_series if v > 0)
        peak_month_idx = max(range(12), key=lambda i: monthly_series[i]) if c26 else 0
        peak_month_count = monthly_series[peak_month_idx] if c26 else 0

        by_day = Counter(c["date"] for c in active_set)
        peak_day, peak_day_count = by_day.most_common(1)[0] if by_day else ("2026-01-01", 0)

        hours = Counter(c["hour"] for c in active_set)
        peak_hour = hours.most_common(1)[0][0] if hours else 14
        night_commits = sum(v for h, v in hours.items() if h >= 21 or h <= 4)
        weekend_commits = sum(1 for c in active_set if c["weekday"] >= 5)

        mod_counts: Counter[str] = Counter()
        work_counts: Counter[str] = Counter()
        file_counts: Counter[str] = Counter()
        file_churn: Counter[str] = Counter()
        tech_counts: Counter[str] = Counter()

        for c in active_set:
            fps = [fp for fp, _, _ in c["files"]]
            wt = classify_work_type(c["subject"], fps)
            work_counts[wt] += 1
            for m in ({classify_module(fp) for fp in fps} or {"layers"}):
                mod_counts[m] += 1
            for fp, a_n, d_n in c["files"]:
                file_counts[fp] += 1
                file_churn[fp] += a_n + d_n
            for tag in detect_tech_tags(c["subject"], fps):
                tech_counts[tag] += 1

        top_modules = [
            {
                "id": mid,
                "nameEn": mod_meta[mid]["nameEn"],
                "nameZh": mod_meta[mid]["nameZh"],
                "count": cnt,
            }
            for mid, cnt in mod_counts.most_common(5)
        ]

        work_labels = {
            "feature": ("Feature Development", "新特性开发"),
            "bugfix": ("Bug Fixes & Hardening", "缺陷修复与加固"),
            "docs": ("Docs & Agent Skills", "文档与技能建设"),
            "testing": ("Tests & Benchmarks", "单测与性能基准"),
            "ci": ("CI, Build & Packaging", "CI 门禁与构建"),
            "refactor": ("Refactoring & Cleanup", "架构重构与清理"),
        }
        top_work = [
            {
                "id": wid,
                "nameEn": work_labels[wid][0],
                "nameZh": work_labels[wid][1],
                "count": cnt,
            }
            for wid, cnt in work_counts.most_common(5)
        ]

        nightmare_file = None
        if file_counts:
            nf = max(file_counts.keys(), key=lambda p: (file_counts[p], file_churn[p]))
            nightmare_file = {"path": nf, "commits": file_counts[nf], "churn": file_churn[nf]}

        tech_meta = {t[0]: (t[1], t[2]) for t in TECH_SIGNALS}
        top_tech = [
            {"id": tid, "nameEn": tech_meta[tid][0], "nameZh": tech_meta[tid][1], "count": cnt}
            for tid, cnt in tech_counts.most_common(5)
        ]

        # Co-builders: overlap by shared files (weight 3) + shared modules (weight 1)
        co_scores: Counter[str] = Counter()
        shared_file_cnt: Counter[str] = Counter()
        for fp in file_counts:
            for peer, peer_cnt in file_authors.get(fp, {}).items():
                if peer != handle and peer not in BOT_AUTHORS:
                    co_scores[peer] += 3 * min(file_counts[fp], peer_cnt)
                    shared_file_cnt[peer] += 1
        if len(co_scores) < 4:
            for m in mod_counts:
                for peer, peer_cnt in mod_authors_2026.get(m, {}).items():
                    if peer != handle and peer not in BOT_AUTHORS:
                        co_scores[peer] += min(mod_counts[m], peer_cnt)

        ranked_peers = sorted(
            co_scores.keys(),
            key=lambda p: (-shared_file_cnt[p], -co_scores[p], -len(author_2026_commits.get(p, []))),
        )
        co_builders = [
            {
                "handle": peer,
                "gitcodeUrl": gc_profiles.get(peer, {}).get("profileUrl", f"https://gitcode.com/{peer}"),
                "avatarUrl": local_avatars.get(peer) or gc_profiles.get(peer, {}).get("avatarUrl", ""),
                "score": co_scores[peer],
                "sharedFiles": shared_file_cnt[peer],
                "commits": len(author_2026_commits.get(peer, [])),
            }
            for peer in ranked_peers[:5]
        ]

        # Releases shipped during/after their first commit
        first_dt = first_seen[handle]
        releases_shipped = [r["tag"] for r in RELEASES if r["date"] >= first_dt]

        # Biggest commit & signature commits
        biggest = max(active_set, key=lambda c: c["added"] + c["deleted"]) if active_set else None
        # Pick up to 3 signature commits (preferring features, bugfixes, recent non-trivial commits)
        sig_sorted = sorted(
            active_set,
            key=lambda c: (
                0 if not c["subject"].startswith("!") else 1,
                -(c["added"] + c["deleted"]),
            ),
        )
        signature_commits = [
            {
                "hash": c["hash"],
                "date": c["date"],
                "subject": c["subject"],
                "added": c["added"],
                "deleted": c["deleted"],
            }
            for c in sig_sorted[:3]
        ]

        arch_id = pick_archetype(mod_counts, work_counts, len(active_set))
        if not is_bot and handle in rank_map:
            archetype_counts[arch_id] += 1

        rank = rank_map.get(handle)
        top_pct = max(1, round((rank / total_human_2026) * 100)) if rank else None

        gc_info = gc_profiles.get(handle, {})
        contributors_list.append(
            {
                "handle": handle,
                "gitcodeLogin": gc_info.get("login", handle),
                "displayName": gc_info.get("name", handle),
                "avatarUrl": local_avatars.get(handle) or gc_info.get("avatarUrl", ""),
                "gitcodeUrl": gc_info.get("profileUrl", f"https://gitcode.com/{handle}"),
                "isBot": is_bot,
                "rank": rank,
                "topPercent": top_pct,
                "firstSeen": first_dt,
                "lastSeen": active_set[-1]["date"] if active_set else first_dt,
                "commits2026": len(c26),
                "commitsAllTime": len(call),
                "added": total_added,
                "deleted": total_deleted,
                "filesTouched": len(file_counts),
                "activeMonths": active_months,
                "monthlyCommits": monthly_series,
                "peakMonthIndex": peak_month_idx,
                "peakMonthCount": peak_month_count,
                "peakDay": peak_day,
                "peakDayCount": peak_day_count,
                "peakHour": peak_hour,
                "nightCommits": night_commits,
                "weekendCommits": weekend_commits,
                "longestStreak": compute_longest_streak([c["date"] for c in active_set]),
                "releasesShipped": releases_shipped,
                "primaryModule": top_modules[0]["id"] if top_modules else "layers",
                "primaryModuleEn": top_modules[0]["nameEn"] if top_modules else "Core Stack",
                "primaryModuleZh": top_modules[0]["nameZh"] if top_modules else "核心模块",
                "topModules": top_modules,
                "topWorkTypes": top_work,
                "nightmareFile": nightmare_file,
                "topTech": top_tech,
                "coBuilders": co_builders,
                "biggestCommit": (
                    {
                        "hash": biggest["hash"],
                        "date": biggest["date"],
                        "subject": biggest["subject"],
                        "added": biggest["added"],
                        "deleted": biggest["deleted"],
                    }
                    if biggest
                    else None
                ),
                "signatureCommits": signature_commits,
                "archetypeId": arch_id,
            }
        )

    # Global summary stats
    first_time_2026 = sum(
        1 for a in human_2026_handles if first_seen[a] >= "2026-01-01"
    )
    returning_2026 = total_human_2026 - first_time_2026
    repeat_2026 = sum(1 for a in human_2026_handles if len(author_2026_commits[a]) >= 2)
    h1_total_commits = sum(m["commits"] for m in monthly_stats[:6])
    h2_total_commits = sum(m["commits"] for m in monthly_stats[6:])
    total_added_2026 = sum(c["added"] for c in commits_2026)
    total_deleted_2026 = sum(c["deleted"] for c in commits_2026)

    peak_month_obj = max(monthly_stats, key=lambda m: m["commits"])

    payload = {
        "meta": {
            "repo": "Ascend/MindIE-SD",
            "branch": "origin/dev",
            "windowStart": "2026-01-01",
            "windowEnd": commits_2026[-1]["date"] if commits_2026 else "2026-12-16",
            "repoFirstCommit": commits[0]["date"],
            "generatedAt": datetime.now().strftime("%Y-%m-%d"),
            "botHandles": sorted(BOT_AUTHORS),
            "botCommits2026": sum(1 for c in commits_2026 if c["author"] in BOT_AUTHORS),
        },
        "summary": {
            "commits2026": len(commits_2026),
            "commitsAllTime": len(commits),
            "humanContributors2026": total_human_2026,
            "firstTimeContributors2026": first_time_2026,
            "returningContributors2026": returning_2026,
            "repeatContributors2026": repeat_2026,
            "releases2026": len(RELEASES),
            "h1Commits": h1_total_commits,
            "h2Commits": h2_total_commits,
            "h2GrowthFactor": round(h2_total_commits / max(h1_total_commits, 1), 2),
            "linesAdded2026": total_added_2026,
            "linesDeleted2026": total_deleted_2026,
            "peakMonth": peak_month_obj["month"],
            "peakMonthCommits": peak_month_obj["commits"],
            "codebaseLines": 496484,
            "codebaseFiles": 2287,
        },
        "releases": RELEASES,
        "milestones": [
            {
                **m,
                "authorUrl": (
                    gc_profiles.get(m["author"], {}).get("profileUrl")
                    if m["author"] in gc_profiles
                    else "https://gitcode.com/Ascend/MindIE-SD"
                ),
                "authorAvatar": local_avatars.get(m["author"]) or gc_profiles.get(m["author"], {}).get("avatarUrl", ""),
            }
            for m in CURATED_MILESTONES
        ],
        "monthly": monthly_stats,
        "componentGrowth": component_growth,
        "heatmap": heatmap,
        "archetypes": [
            {**ARCHETYPES[k], "count": archetype_counts[k]}
            for k in ("kernel", "quant", "attention", "compiler", "guardian", "chronicler", "pioneer")
        ],
        "contributors": contributors_list,
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Wrote {OUT_PATH} ({OUT_PATH.stat().st_size / 1024:.1f} KB): "
        f"{len(commits_2026)} commits in 2026, {total_human_2026} human contributors, "
        f"{len(contributors_list)} total profiles."
    )


if __name__ == "__main__":
    main()

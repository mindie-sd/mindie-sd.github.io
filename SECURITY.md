# MindIE SD 官网安全政策 / Website Security Policy

[简体中文](#简体中文) | [English](#english)

## 简体中文

本文件适用于 MindIE SD 官方展示网站与工程技术博客仓库（`mindie-sd/mindie-sd.github.io`）。
核心推理引擎（Python / AscendC）的安全声明与主机/集群加固指南，请一并参阅主仓
[`Ascend/MindIE-SD/SECURITY.md`](https://gitcode.com/Ascend/MindIE-SD/blob/dev/SECURITY.md)。

### 1. 漏洞与安全事件上报（请勿公开披露）

如果你发现本网站存在安全漏洞（如 XSS、CSP 绕过、供应链依赖漏洞、敏感信息泄露等），
**请勿提交公开 Issue 或公开 PR**，请通过以下受控渠道上报：

1. **GitHub 私有漏洞报告（推荐）**：通过本仓库 `Security → Advisories → Report a vulnerability` 提交私有报告。
2. **Ascend 社区漏洞管理流程**：遵循
   [Ascend 社区安全漏洞管理规范](https://gitcode.com/Ascend/community/blob/master/docs/security.md) 上报。
3. **行为准则或内容合规紧急下架**：如涉及隐私泄露、未授权素材或内容合规风险，请联系
   <contact@ascend.osinfra.cn> 并同步联系仓库维护者处理。

### 2. 站点安全架构与基线

本站点采用纯静态单页应用（Vite + React + TypeScript）托管于 GitHub Pages：

- **传输安全**：强制启用 HTTPS（`Enforce HTTPS`），不收集、不存储任何用户凭证或个人隐私数据。
- **渲染防注入（XSS 防护）**：博客 Markdown 渲染层（`src/utils/blogLoader.ts`）禁用原始 HTML 执行、校验链接/图片 URL 协议（拦截 `javascript:` / `vbscript:` / 危险 `data:`），并通过 `DOMPurify` 执行二次净化。
- **内容安全策略（CSP）**：`index.html` 配置严格 `Content-Security-Policy`（`script-src 'self'`、`object-src 'none'`、`connect-src 'self' https://pypi.org`）与 `Referrer-Policy: strict-origin-when-cross-origin`；外部跳转链接统一启用 `rel="noopener noreferrer"`。
- **媒体与敏感信息门禁**：构建与 PR 门禁（`scripts/check_content.mjs`）自动拦截博客原始 HTML/脚本、常见私网 IP / 内部邮箱 / 私钥特征，以及 PNG 图片中的 EXIF/XMP/文本元数据块。
- **分支与供应链安全**：`main` 分支开启保护与 `CODEOWNERS` 评审，启用 GitHub Secret Scanning、Push Protection 与 Dependabot 安全告警。

### 3. 内容合规与知识产权声明

本仓库对外展示的所有模型指标、芯片型号、技术博客与多媒体资源均须基于已公开资料、
已发表论文或已完成专利受理/对外口径审批的内容。任何未公开专利技术细节、涉密参数或
内部环境信息不得提交至本公开仓库。

---

## English

This policy applies to the official MindIE SD website and engineering blog repository
(`mindie-sd/mindie-sd.github.io`). For the core inference engine security policy and
cluster hardening guidelines, refer to
[`Ascend/MindIE-SD/SECURITY.md`](https://gitcode.com/Ascend/MindIE-SD/blob/dev/SECURITY.md).

### 1. Reporting Vulnerabilities (Do Not Disclose Publicly)

If you discover a security vulnerability in this website (such as XSS, CSP bypass,
supply-chain dependency flaws, or accidental sensitive-data exposure), **do not open a
public Issue or Pull Request**. Please report it through one of the following private channels:

1. **GitHub Private Vulnerability Reporting (Recommended)**: Submit a private report via
   `Security → Advisories → Report a vulnerability` in this repository.
2. **Ascend Community Security Process**: Follow the
   [Ascend Community Vulnerability Management Policy](https://gitcode.com/Ascend/community/blob/master/docs/security.md).
3. **Urgent Content / Privacy Takedowns**: Email <contact@ascend.osinfra.cn> and notify
   the repository maintainers.

### 2. Website Security Baseline

This site is built as a static SPA (Vite + React + TypeScript) deployed on GitHub Pages:

- **Transport & Privacy**: HTTPS is enforced; the site collects and stores no user credentials or PII.
- **XSS Defense-in-Depth**: Blog Markdown rendering (`src/utils/blogLoader.ts`) escapes raw HTML tokens, validates link/image URL schemes (blocking `javascript:`, `vbscript:`, and unsafe `data:` URIs), and sanitizes output via `DOMPurify`.
- **Browser Isolation**: `index.html` enforces a strict `Content-Security-Policy` (`script-src 'self'`, `object-src 'none'`, `connect-src 'self' https://pypi.org`) and `Referrer-Policy: strict-origin-when-cross-origin`; all `target="_blank"` anchors set `rel="noopener noreferrer"`.
- **Content & Asset Hygiene Gate**: `scripts/check_content.mjs` blocks raw HTML/scripts in blog posts, private IP / internal email / private key patterns, and ancillary EXIF/XMP/text metadata chunks in PNG assets.
- **Repository & Supply-Chain Protection**: `main` branch protection with `CODEOWNERS` review, GitHub Secret Scanning, Push Protection, and Dependabot security alerts.

### 3. Disclosure & Intellectual Property Notice

All published metrics, hardware references, blog posts, and media assets must originate from
publicly released `Ascend/MindIE-SD` documentation, published papers, or approved external
disclosures. Never commit unfiled patentable inventions, confidential benchmarks, or
internal infrastructure details to this public repository.

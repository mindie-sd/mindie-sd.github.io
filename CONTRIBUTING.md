# Contributing to MindIE SD Website / MindIE SD 官网贡献指南

[简体中文](#简体中文) | [English](#english)

本仓库（`mindie-sd/mindie-sd.github.io`）是 MindIE SD 官方展示网站与技术博客仓库，
治理原则与主仓 [`Ascend/MindIE-SD`](https://gitcode.com/Ascend/MindIE-SD/blob/dev/CONTRIBUTING.md)
保持一致。提交 Issue、PR、博客文章或评审即表示你同意遵守 [行为准则](CODE_OF_CONDUCT.md)。
如发现安全漏洞，请勿提交公开 Issue，请按 [安全政策](SECURITY.md) 私下报告。

## 简体中文

### 1. 许可证与版权头要求

- 本仓库遵循 **木兰宽松许可证，第 2 版（Mulan PSL v2）**，详见根目录 [`LICENSE`](LICENSE)。
- 所有新增或修改的源码与脚本文件（`.ts` / `.tsx` / `.mjs` / `.css` / `.sh`）必须包含标准
  Mulan PSL v2 文件头版权声明（参见 [`LICENSE`](LICENSE) 示例，年份写完整区间如 `2026-2026`）。
- 引入第三方前端依赖前必须确认其许可证与 Mulan PSL v2 兼容（禁止引入 GPL/AGPL 等强传染性依赖），
  并同步更新 [`THIRD_PARTY_LICENSES.txt`](THIRD_PARTY_LICENSES.txt)。

### 2. CLA / DCO 贡献声明

- 面向 Ascend 社区的贡献遵循 Ascend CLA 要求（签署入口：<https://clasign.osinfra.cn/sign/Z2l0ZWUlMkZhc2NlbmQ=>）。
- 在本 GitHub 组织完成 Ascend 官方 CLA 机器人统一接入前，建议所有提交通过 `git commit -s`
  附带 DCO 签名行（`Signed-off-by: Name <email>`），声明你拥有所提交内容的合法授权。

### 3. 分支、提交与 PR 规范

- `main` 为受保护分支，**禁止直接推送或强制推送**；所有变更必须通过独立主题分支向 `main` 提交 PR。
- Commit 与 PR 标题遵循主仓格式：`[Type][Scope]Summary`（`Type` 取值：`Feature`、`Bugfix`、`Docs`、`CI`、`Refactor`、`Test`、`Chore`）。
- 完整填写 [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md) 中的技术检查项与合规勾选清单。
- 提交前本地必须通过完整构建与门禁检查：

```bash
npm ci
npm run build
```

### 4. 网站安全、敏感信息与专利合规审查（强制要求）

在提交或合入任何博客、基准数据、代码或多媒体资源前，作者与 `CODEOWNERS` 评审人必须确认：

1. **专利与对外公开口径**：涉及算法原理、算子融合、量化/稀疏方案或硬件实测数据时，须确保对应内容已开源于 `Ascend/MindIE-SD` 主仓、已公开发表论文，或已完成专利受理与对外发布审批，严禁泄露未申请专利的核心创新细节或未公开芯片/项目内部代号。
2. **政治与敏感信息合规**：不得包含不当政治/主权/地域表述、贬损竞品言论、内网 IP、企业邮箱、工号、AK/SK 或任何密钥凭据。
3. **Web 安全**：博客 Markdown 禁止写入原始 `<script>` / `<iframe>` / 内联事件处理器 / `javascript:` 链接；外链统一使用 HTTPS。
4. **多媒体素材合规**：图片与视频须具有合法版权或开源授权，无内网水印，并已清除 EXIF/XMP 等隐私元数据。

---

## English

This repository (`mindie-sd/mindie-sd.github.io`) hosts the official MindIE SD website and
engineering blog, aligned with the governance rules of
[`Ascend/MindIE-SD`](https://gitcode.com/Ascend/MindIE-SD/blob/dev/CONTRIBUTING.md).
By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
For security vulnerabilities, do not open a public Issue—follow [SECURITY.md](SECURITY.md).

### 1. License & Copyright Headers

- This repository is licensed under **Mulan PSL v2** (see [`LICENSE`](LICENSE)).
- Every source and script file (`.ts`, `.tsx`, `.mjs`, `.css`, `.sh`) must carry the standard
  Mulan PSL v2 copyright header (matching [`LICENSE`](LICENSE), e.g., `2026-2026`).
- Any new runtime dependency must be license-compatible with Mulan PSL v2 (no GPL/AGPL) and
  recorded in [`THIRD_PARTY_LICENSES.txt`](THIRD_PARTY_LICENSES.txt).

### 2. CLA / DCO

- Contributions to Ascend community projects follow the Ascend CLA
  (<https://clasign.osinfra.cn/sign/Z2l0ZWUlMkZhc2NlbmQ=>).
- While official Ascend CLA bot integration is being provisioned for this GitHub organization,
  contributors are encouraged to sign off commits with `git commit -s` (`Signed-off-by:`).

### 3. Branching, Commits & PRs

- `main` is protected; direct pushes and force-pushes are disabled. Open a Pull Request from a topic branch.
- Follow the main repository commit and PR title convention: `[Type][Scope]Summary`
  (`Feature`, `Bugfix`, `Docs`, `CI`, `Refactor`, `Test`, `Chore`).
- Complete all checklists in [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md).
- Verify locally before requesting review:

```bash
npm ci
npm run build
```

### 4. Security, Sensitive Content & Patent Disclosure Review (Mandatory)

Before merging any blog post, benchmark table, code change, or media asset, both the author
and `CODEOWNERS` reviewers must confirm:

1. **Patent & Public Disclosure**: All technical methods, kernel optimizations, metrics, and hardware references are already publicly released in `Ascend/MindIE-SD` / published papers, or have received patent-filing and external-disclosure clearance.
2. **Sensitive & Political Compliance**: No sensitive political/territorial inaccuracies, competitor disparagement, private IPs, corporate emails, credentials, or internal codenames.
3. **Web Security**: No raw HTML scripts/iframes/inline event handlers or `javascript:` links in Markdown; use HTTPS for external links.
4. **Media Hygiene**: Valid copyright/license for all images and videos, no internal watermarks, and stripped EXIF/XMP privacy metadata.

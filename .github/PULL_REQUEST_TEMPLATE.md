## Summary / 变更说明

<!-- Briefly describe what changed and why. Follow PR title format: [Type][Scope]Summary -->

## Change Type / 变更类型

- [ ] New technical blog post / paper digest (`src/content/blog/*.md`)
- [ ] MindIE SD version release update (`src/data/releaseConfig.ts`, models, news, release blog)
- [ ] Model matrix / benchmark / launch recipe update (`src/data/models.ts`, `src/data/siteData.ts`, `src/data/showcaseConfig.ts`)
- [ ] UI / styling / security / CI / governance improvement

## Technical & Build Verification / 技术与构建验证

- [ ] Ran `npm run build` locally with zero errors (`check_content.mjs` + `tsc` + `vite build` + feeds)
- [ ] Verified Dark/Light themes and EN/中文 UI if components were modified
- [ ] At most one blog post has `featured: true`

## License, Security & Content Compliance Checklist / 许可、安全与合规自查（必填）

- [ ] **License & Copyright Headers**: All new/modified source and script files include the standard Mulan PSL v2 copyright header; any new dependency is license-compatible and documented in `THIRD_PARTY_LICENSES.txt`.
- [ ] **Patent & External Disclosure Review / 专利与对外口径确认**: All algorithms, kernel optimizations, benchmarks, and hardware details are already publicly released in `Ascend/MindIE-SD` / published papers, or have completed patent filing & external disclosure approval (contains NO unfiled patentable secrets or unreleased internal codenames).
- [ ] **Sensitive & Political Content Review / 敏感与涉政内容自查**: Verified free of sensitive political/territorial issues, disparaging competitor claims, internal emails, private IPs, credentials, or confidential internal environment details.
- [ ] **Media & Asset Hygiene / 媒体版权与元数据清理**: New images/videos have lawful rights, contain no internal watermarks, comply with size limits (`< 2 MB` recommended for images), and have stripped EXIF/XMP/privacy metadata.
- [ ] **Web Security / 站点安全**: Blog Markdown contains no raw HTML/scripts/inline event handlers or `javascript:` links; external links use HTTPS and `rel="noopener noreferrer"`.

# Changelog

English · [简体中文](CHANGELOG.zh-CN.md)

All notable changes to AIFast Link will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [1.5.5] - 2026-12-01

### Changed

- **AIFast Link Rebrand**: Updated application branding, installer metadata, window titles, tray tooltip, and documentation links to AIFast Link.
- **Relay & Card Shop Integration**: Configured `https://www.aifast.link` (`new-api` integration) as the primary model API relay and linked the official card shop (`https://wzyp.cn/shop/Z_z-ISGG`), with bundled offline announcement fallback.
- **Provider Presets Cleanup**: Pinned AIFast Link first across Codex, Claude Code, and Claude Desktop presets, stripped tracking/referral parameters from official direct providers, and removed third-party relay presets.
- **Runtime Isolation & Security**: Switched default data directory to `.aifastlink`, default ports to `19529` / `18082`, DeepLink schemes to `aifastlink` / `aifast-link`, and configured dedicated updater endpoints and Minisign public key.

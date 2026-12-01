# 更新日志

简体中文 · [English](CHANGELOG.md)

本文件记录 AIFast Link 的所有重要变更。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)。

---

## [1.5.5] - 2026-12-01

### 变更

- **AIFast Link 品牌全面替换**：更新应用名称、安装包元数据、窗口标题、托盘提示、语言包与相关链接为 AIFast Link。
- **专属中转站与发卡站接入**：默认接入 `https://www.aifast.link`（`new-api` 协议）与专属发卡站（`https://wzyp.cn/shop/Z_z-ISGG`），支持离线内置公告与中转站配置兜底。
- **精简供应商预设列表**：在 Codex、Claude Code 与 Claude Desktop 预设中置顶 AIFast Link，清理第三方返佣中转预设并移除官方直连预设中的推广参数。
- **运行目录与更新通道隔离**：启用独立数据目录 `.aifastlink`、默认端口 `19529` / `18082`、DeepLink 协议 `aifastlink` / `aifast-link` 以及专属 GitHub Releases 自动更新与签名公钥。

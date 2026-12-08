# Mutsunn1 Journal

基于 **Astro + GitHub Pages** 的杂志卡片风静态博客，默认采用隐私优先配置。

## 特性

- **杂志卡片风排版**：封面精选头条 + 响应式卡片网格 + 分类筛选 + 亮暗主题切换
- **内置矢量封面**：提供 6 种杂志主题色（`terracotta` / `cobalt` / `sage` / `amber` / `slate` / `plum`），无需找图也无 EXIF 泄露风险
- **阅读体验**：自动目录大纲（TOC）、Shiki 双主题代码高亮、一键复制代码块、阅读时间估算、RSS 订阅与 Sitemap
- **隐私优先**：
  - 仓库本地独立 Git 身份（GitHub `noreply` 邮箱）
  - 禁用生产环境 Sourcemap，防止泄露本地路径
  - 零第三方统计脚本与外部字体 CDN
  - 内置 `npm run privacy-check` 与 `.githooks/pre-commit` 提交前自动审查

## 日常写作

1. 在 `src/content/blog/` 下新建 `.md` 文件：

```yaml
---
title: "文章标题"
description: "首页卡片摘要"
pubDate: 2026-12-08
category: "随笔"
tags: ["标签1", "标签2"]
coverTheme: "terracotta"
coverSubtitle: "Editorial Note"
featured: false
draft: false
aiGenerated: false # 若为 LLM 生成内容请设为 true，并在 tags 中包含 "AI生成"
aiModel: ""        # aiGenerated 为 true 时必填，如 "Gemini 4 Neon"
---
```

> 站点在 `src/content.config.ts` 中内置了构建期强校验：凡是 `aiGenerated: true` 的文章，必须同时标注 `aiModel` 并在 `tags` 中包含 `"AI生成"`，否则构建会自动拦截。

2. 本地预览：

```bash
npm run dev
```

3. 构建并执行隐私审查：

```bash
npm run verify
```

4. 提交并推送到 `main`，GitHub Actions 会自动构建并部署到 `https://mutsunn1.github.io/`。

## 自定义博客信息

修改 `src/site.config.ts` 中的博客名称、标语、描述和导航项即可。

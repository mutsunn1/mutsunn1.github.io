---
title: "写作与发布工作流：Markdown 封面与 Frontmatter 指南"
description: "一篇写给未来的自己的速查手册：如何在几分钟内新建文章、切换杂志封面主题、预览草稿并自动部署上线。"
pubDate: 2026-12-03
category: "笔记"
tags: ["AI生成", "Astro", "Markdown", "工作流"]
coverTheme: "sage"
coverSubtitle: "Editorial Writing Guide"
aiGenerated: true
aiModel: "Gemini 4 Neon"
---

好的博客系统应该让「写一篇新文章」这件事毫无摩擦。基于 Astro 的 Content Collections，所有文章都存放在 `src/content/blog/` 目录下，使用标准 Markdown 编写。

## 新建一篇文章

在 `src/content/blog/` 中新建一个 `.md` 文件，顶部填写 Frontmatter 即可：

```yaml
---
title: "你的文章标题"
description: "用于首页卡片和 SEO 的简短摘要。"
pubDate: 2026-12-08
category: "技术"
tags: ["工具", "效率"]
coverTheme: "amber"
coverSubtitle: "Issue Subtitle"
featured: false
draft: false
# 若文章包含由 LLM 生成的内容，需同时开启以下字段并在 tags 中保留 "AI生成"
aiGenerated: false
aiModel: ""
---
```

> **内容透明规范**：所有由大语言模型（LLM）生成的文章，必须在 Frontmatter 中设置 `aiGenerated: true`、在 `aiModel` 填写具体模型名称（如 `"Gemini 4 Neon"`），并在 `tags` 中加入 `"AI生成"`。构建期会自动校验，未填写模型名称或缺少标签将无法通过构建。

## 内置封面主题色

如果暂时没有合适的配图，只需指定 `coverTheme`，站点会自动生成一张无 EXIF、高清自适应的杂志几何封面：

- `terracotta`：陶土赤褐，适合开篇与深度长文；
- `cobalt`：钴蓝深海，适合技术与工程类文章；
- `sage`：鼠尾草绿，适合工作流、工具与效率笔记；
- `amber`：暖琥珀金，适合书评、影评与设计思考；
- `slate`：冷石板灰，适合架构记录与复盘总结；
- `plum`：暮梅暗紫，适合随想与创意实验。

如果需要自定义封面图片，请先清理图片 EXIF 后放入 `public/images/`，再通过 `cover: "/images/your-cover.webp"` 引用。

## 本地预览与自动发布

写作时可以随时启动本地开发服务器，保存即实时刷新：

```bash
npm run dev
```

确认无误后提交并推送到 `main` 分支，GitHub Actions 会自动执行构建并更新线上站点。尚未写完的文章只需在 Frontmatter 中设置 `draft: true`，便不会出现在公开页面与 RSS 中。

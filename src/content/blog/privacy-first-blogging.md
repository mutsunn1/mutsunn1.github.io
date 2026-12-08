---
title: "静态博客的隐私防护清单：如何避免泄露真实信息"
description: "从 Git 提交邮箱、构建产物 sourcemap、图片 EXIF 元数据到第三方统计脚本，梳理搭建 GitHub Pages 博客时容易忽略的隐私细节。"
pubDate: 2026-12-06
category: "技术"
tags: ["AI生成", "隐私", "Git", "GitHub Pages"]
coverTheme: "cobalt"
coverSubtitle: "Privacy-First Engineering"
aiGenerated: true
aiModel: "Gemini 4 Neon"
---

公开写博客并不意味着必须把个人隐私一起暴露在互联网上。很多时候，真实信息并不是写在文章正文里的，而是藏在 **Git 提交记录**、**构建产物** 或 **图片元数据** 中。

这篇文章记录了本站已经内置的几道隐私防线。

## 1. 隔离 Git 提交身份

全局 `git config` 通常保存着个人常用邮箱甚至真实姓名。一旦推送到公开仓库，哪怕网页端折叠了邮箱，别人依然可以通过 `git log` 或在提交链接后加上 `.patch` 直接看到原始邮箱。

在本仓库中，建议始终使用独立的本地配置，并采用 GitHub 官方提供的 `noreply` 邮箱格式：

```bash
git config user.name "mutsunn1"
git config user.email "<ID>+mutsunn1@users.noreply.github.com"
```

配合仓库自带的 `.githooks/pre-commit` 钩子，每次提交前都会自动校验作者身份，防止误用全局真实邮箱。

## 2. 关闭生产环境 Sourcemap

不少前端构建工具默认会生成 `.map` 文件，里面可能携带本机绝对路径（例如操作系统用户名或工作目录结构）。在 `astro.config.mjs` 中显式关闭即可：

```js
export default defineConfig({
  vite: {
    build: {
      sourcemap: false,
    },
  },
});
```

同时，站点通过 **GitHub Actions** 在云端干净的容器环境中自动构建并发布到 GitHub Pages，本地临时文件与环境变量完全不会进入线上产物。

## 3. 警惕图片 EXIF 元数据

手机或相机直出的照片往往带有拍摄设备型号、精确时间，甚至 GPS 经纬度。

| 媒体类型 | 常见泄露字段 | 建议做法 |
| --- | --- | --- |
| JPG / HEIC 照片 | GPS 坐标、相机型号、拍摄时间 | 上传前使用工具清除 EXIF，或转为无元数据 WebP |
| 桌面截图 | 窗口标题、状态栏用户名、文件路径 | 裁剪无关区域，避免截入完整终端路径 |
| 文章封面图 | 外链图床 Referer 与追踪 | 优先使用内置矢量封面或本地清理后的静态图片 |

## 4. 零外部追踪脚本

本站不引入第三方字体 CDN、统计分析脚本或外部评论插件，所有字体与样式均在本地完成渲染。这既让国内外的访问速度都保持轻快，也避免向第三方平台暴露访客与站点信息。

每次发布前，还可以运行内置的隐私自检命令：

```bash
npm run verify
```

它会完成完整构建，并扫描提交历史、源代码与构建产物中的潜在泄露风险。

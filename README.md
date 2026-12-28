# 王献超的博客

基于 **Hugo + Stack** 的静态个人博客，当前先在本地跑通，域名、备案、评论和服务器部署放到后续阶段。

## 技术栈

- Hugo `0.171.2` extended（与 starter 的 GitHub Actions 版本一致）
- Dart Sass `1.108.2`
- [Hugo Theme Stack](https://github.com/CaiJimmy/hugo-theme-stack) `v4.0.4`，通过 Hugo Modules 引入

> Stack 使用 GPL-3.0 协议，页脚的 “Theme Stack designed by Jimmy” 署名和链接需要保留。

## 本地运行

工具已经放在项目内的 `.tools/` 目录（不提交 Git）。启动开发服务器：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\dev.ps1
```

打开 <http://localhost:1313/>。停止服务按 `Ctrl+C`。

构建静态文件：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build.ps1
```

产物输出到 `public/`。

## 目录说明

```text
config/_default/       站点配置、菜单、评论等
content/post/          文章（一篇教程一个 Page Bundle 目录）
content/page/          归档页、搜索页
assets/img/            头像、favicon 等站点图片
assets/scss/           自定义样式入口
layouts/_partials/     项目级模板覆盖，不修改主题源码
scripts/               本地开发 / 构建脚本
```

## 写文章

新建 `content/post/<slug>/index.md`，图片和 `index.md` 放在同一目录：

```text
content/post/my-tutorial/
├── index.md
├── cover.jpg
└── step-1.png
```

Front matter 示例：

```yaml
---
title: 教程标题
description: 一句话摘要，会显示在列表页
slug: my-tutorial
date: 2026-12-28 20:00:00 +0800
image: cover.jpg
categories:
    - 教程
tags:
    - Hugo
    - Stack
---
```

正文中用相对路径引用图片：

```markdown
![步骤一](step-1.png)
```

## 当前状态

- [x] 简体中文站点、头像与 favicon、两篇示例内容
- [x] 图片使用 Page Bundle 管理，支持 PhotoSwipe 点击放大
- [x] 移除 Google Fonts 与 jsDelivr 外部依赖，改用本地资源
- [ ] 评论：配置里已保留 `[comments]` 开关，当前关闭，部署方式确定后接入 Giscus / Waline / Twikoo
- [ ] 域名与 ICP 备案
- [ ] 部署到腾讯云轻量应用服务器

## 上线前

1. 把 `config/_default/config.toml` 的 `baseurl` 改成正式域名。
2. 在 `config/_default/params.toml` 中打开 `comments.enabled` 并填写所选评论服务的配置。
3. 当前 `.github/workflows/deploy.yml` 面向 GitHub Pages；如果部署到腾讯云，需要改成自己的构建 / 同步流程。

---
title: 在 Hugo Stack 里插入并放大教程图片
description: 用 Page Bundle 管理教程配图，验证多图排版和 PhotoSwipe 点击放大。
slug: hugo-stack-image-tutorial
date: 2026-12-27 18:00:00 +0800
draft: true
image: 1.jpg
categories:
    - 教程
tags:
    - Hugo
    - Stack
    - 图片
    - 教程
---

写教程时，图片往往比文字更关键。这篇教程验证三件事：图片跟着文章走、多图能并排展示、点击后能放大查看。

## 第一步：一篇教程一个目录

把 Markdown 和图片放在同一个 Page Bundle 目录里：

```text
content/post/hugo-stack-image-tutorial/
├── index.md
├── 1.jpg
└── 2.jpg
```

这样移动或备份文章时不会丢图，Hugo 也能读取图片尺寸，生成响应式图片和缩略图。

## 第二步：在 Markdown 里引用

单张图片直接写相对路径：

```markdown
![示意图 1：渐变背景](1.jpg)
```

把两张图连续写在同一段、中间不留空行，Stack 会把它们排成一组可点击放大的图集：

```markdown
![示意图 1：渐变背景](1.jpg) ![示意图 2：柔和光斑](2.jpg)
```

## 实际效果

单张图：

![示意图 1：渐变背景](1.jpg)

两张图并排，点击任意一张进入 PhotoSwipe，可左右切换和缩放：

![示意图 1：渐变背景](1.jpg) ![示意图 2：柔和光斑](2.jpg)

> 图片来自 Hugo Stack Starter 示例素材。`alt` 文本请写清楚图片内容，既方便无障碍阅读，也方便图片加载失败时定位问题。

## 注意点

- 图集只识别同一篇文章目录下的本地图片，外部图片链接不会进入 PhotoSwipe 图集。
- 图片尽量先压缩到合适尺寸，再由 Hugo 生成不同宽度的版本，避免把原图直接塞进页面。
- 需要设置封面时，在 front matter 中写 `image: 1.jpg` 即可。

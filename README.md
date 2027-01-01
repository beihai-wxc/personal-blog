# cx的学习日常

基于 **Hugo** 的静态个人博客，视觉风格复刻自参考站 [2026 in Review](https://irisluan.pomelo.app/wrap2026/)：
纸色底、墨色线框、高饱和色块、1.5px 描边、无圆角、超大号数字。

当前内容已经是真实资料：4 篇服务器部署与工具教程、3 个开源项目、2026 年的备考记录。
后续新增内容直接在后台「文章」里新建或导入即可。

## 技术栈

- Hugo `0.171.2`（extended，工具放在项目内 `.tools/`，不提交 Git）
- 模板与样式全部在项目内（`layouts/` + `assets/`），**不依赖第三方主题**
- 字体：Red Hat Display（SIL OFL 1.1，许可见 `static/fonts/OFL.txt`）；结尾那句话用 Ma Shan Zheng 毛笔体
  （SIL OFL 1.1，裁剪到 3755 个常用字，许可见 `static/fonts/OFL-MaShanZheng.txt`，滚到结尾才加载）
- 交互脚本：原生 JS，无框架、无外部依赖
- 内容管理后台：Decap CMS 3.8.3（MIT，脚本本地化在 `static/admin/`，不依赖外部 CDN）

## 本地运行

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\dev.ps1
```

打开 <http://localhost:1313/>，停止服务按 `Ctrl+C`。

构建静态文件：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build.ps1
```

产物输出到 `public/`。

## 目录说明

```text
config/_default/       站点配置、菜单、参数（菜单与参数是 YAML，可在后台改）
data/home.yaml         首页各区块的文案与数据（主要填充入口，可在后台改）
content/post/          文章（一篇一个目录，Markdown + 图片放一起）
content/archives/      归档页
content/me/             关于我页面（导航左侧按钮指向这里）
layouts/               模板：baseof / home / single / list / taxonomy / 404
layouts/_partials/     组件：导航、页脚、色块、贴纸、首页各区块
assets/css/main.css    全站样式
assets/js/main.js      滚动揭示、贴纸拖拽、贴纸托盘、环形文字滚动
static/admin/          内容管理后台（Decap CMS 脚本、配置、导入功能与第三方许可）
static/fonts/          字体与许可
static/img/            站点图标（favicon.svg）
scripts/               本地开发 / 构建 / 本地后台脚本
scripts/oauth-worker/  线上后台的 GitHub 登录中转（Cloudflare Worker）
```

## 内容管理后台

不用改文件也能写内容：打开后台，填表单、上传资料、点「发布」即可。

### 入口

| 场景 | 地址 | 前提 |
| --- | --- | --- |
| 线上 | `https://beihai-wxc.github.io/personal-blog/admin/` | 先做完下面的「线上登录」一次性配置 |
| 本地 | `http://localhost:1313/admin/` | 跑 `scripts\admin.ps1`（需要 Node.js 20+），点「登录」直接进入，不需要 GitHub 授权 |

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\admin.ps1
```

### 能改什么

| 集合 | 可编辑内容 |
| --- | --- |
| 文章 | 新建 / 编辑 / 删除文章：标题、简介、网址后缀、发布日期、草稿、分类、标签、首页精选、封面图、视频链接、附件、正文 |
| 关于页 | 关于页的标题、简介、正文 |
| 首页内容 | 首页全部区块（Hero、四个数字说明、文章区、项目、年度数据、椭圆金句、气泡、时间线、Top 5、搁置、复盘、能力对比、计划、结尾） |
| 站点设置 | 站名、副标题、站点简介、页脚版权、文章页开关（目录 / 阅读时长 / 字数 / 封面 / 标签） |
| 导航菜单 | 顶部导航与页脚链接 |
| 公告 | 公告 / 祝福弹窗：标题、正文、类型、生效与失效日期、显示范围、延迟、优先级、开关 |
| 彩蛋 | 节日特效：触发日期、允许随机播放的风格、时长、是否每年只播一次、开关 |
| 引用 | 收录外部文章 / 公开文本：原文标题、来源、原文链接、原文发布日期、引用时间、摘录、授权说明、标签、批注 |

发布日期留空即可：保存时自动写入当前时间（按 `config/_default/config.toml` 里的 `timeZone` 换算）。

### 导入文章文件（自动识别转换）

在文章或关于页的编辑界面，右下角有「导入文章文件」按钮，上传后自动填表：

| 格式 | 识别规则 |
| --- | --- |
| `.md` / `.markdown` | 读 front matter（`title`、`description`、`slug`、`video` 等）；没有 front matter 时，标题取第一个 `# 一级标题`，简介取第一段正文 |
| `.txt` | 标题取开头那行短句或文件名，简介取第一段 |
| `.docx` | Word 转 Markdown（标题、加粗、列表、表格、代码块都会转换）；标题取第一个「标题 1」样式 |

导入后自动填好**标题、简介、网址后缀、正文**，front matter 里写了 `video` 也会填；分类和标签需要手动选。
**发布日期不用填**，保存时自动写入当前时间。不支持 PDF，先转成 Markdown 或 Word 再导入。

### 上传资料

| 类型 | 怎么传 | 前端展示 |
| --- | --- | --- |
| 图片 | 封面图字段，或正文编辑器里的图片按钮 | 封面、文章配图 |
| 文档 | 「附件」里的「新增附件」，可填显示名称 | 文章末尾的下载链接 |
| 视频 | **不传文件**，只在「视频链接」里填视频页面地址 | 文章里的「观看视频」按钮 |

文件会存进文章自己的目录（`content/post/<网址后缀>/`），跟着文章一起进 Git。
建议上限：图片 5 MB、文档 20 MB（GitHub 单文件上限 100 MB，仓库建议控制在 1 GB 内）。

### 保存后怎么更新

- **线上**：后台保存 = 提交到 GitHub `main` 分支 → Actions 自动构建 → Pages 发布，约 1–2 分钟生效。
- **本地**：保存直接写入文件，Hugo 预览服务会立刻刷新。

### 公告弹窗与顶部滑动条

- 生效期内**每次打开页面都会弹出**；关闭后在**首页顶部中间**滑下来一条公告条，
  文字太长会自动滚动播放，点一下公告条可以重新打开弹窗，点 × 关闭后不再出现。
- 关闭方式：按钮、点遮罩、ESC（都只是本次关闭，下次还会弹）；
  点「下次不再弹出」之后不再弹窗，只保留公告条。
- 「显示范围」选 `home` 只在首页弹出，选 `all` 全站。
- 过期自动失效（`endAt`），多条同时生效时按「优先级」只显示一条。
- 数据在 `data/announcements.yaml`，后台「公告」集合可以直接改。

### 节日彩蛋

- 只在配置的**当天**（浏览器本地日期）、只在**首页**触发。
- 「允许的风格」里填多个时，**随机播放其中一个**：`fireworks` 烟花、`confetti` 彩带、
  `snow` 雪花、`bubbles` 气泡。
- 当天**每次访问首页都会播放**（后台「只播一次」打开时才只播一次），播完自动停止，也可以点「关闭」；系统开启「减少动态效果」时不播。
- 公告弹窗没关掉之前不会播，避免两个效果叠在一起。
- 数据在 `data/effects.yaml`，后台「彩蛋」集合可以直接改。**农历节日的日期每年不同，启用前请核对。**

### 引用文章

- 收录外部文章或公开文本（例如新年贺词），和文章混排在月份分组里，但左边是「引」字方块、
  右边显示「来源 · 引用日期」，一眼能分清是引用还是自己写的
- 详情页：标题 → 来源 · 引用时间 · 原文发布日期 → 「查看原文」按钮 → 摘录 → 我的批注 → 标签
- 网址是 `/q/网址后缀/`，在后台「引用」集合里新建；模板在 `content/quote/quote-template/`（草稿，不会发布）
- **版权提醒**：默认只放摘录 + 原文链接；全文只在原文是公开文件或明确授权时才放

### 项目超过三个

首页「项目」区块一行最多放三个；超过三个时会自动出现「更多项目（共 N 个）」按钮，
点了进入 `/projects/` 页面看全部项目。内容仍然在后台「首页内容 → 项目」里改，首页和项目页同步更新。

### 两条规则

- **网址后缀**：只能用小写字母、数字和连字符（如 `pytorch-basics`）。首次保存时它同时是文章目录名，之后再改只影响网址。
- **分类**：下拉选项在 `static/admin/config.yml` 的 `options` 里增删；分类决定列表页圆点的颜色。

### 线上登录（一次性配置，不需要域名）

后台页面不能直接拿 GitHub 的密钥，所以需要一个中转把授权码换成令牌。
没配好时，后台页面顶部会有一条提示，点「登录」会跳到一个不存在的网址。

**第 1 步：建 GitHub OAuth App**（1 分钟）

打开 <https://github.com/settings/developers> → OAuth Apps → New OAuth App：

| 字段 | 填什么 |
| --- | --- |
| Application name | 随意，例如 `cx的学习日常 后台` |
| Homepage URL | `http://xccode.me/personal-blog/` |
| Authorization callback URL | `https://<你的 Worker 名>.workers.dev/callback`（第 2 步部署完才知道，可以先填占位，部署后回来改） |

建好后记下 **Client ID**，再点 **Generate a new client secret** 拿到 **Client secret**（只显示一次）。

**第 2 步：部署中转**（2 分钟，免费，二选一）

- **控制台粘贴**（不用装东西）：登录 <https://dash.cloudflare.com> → Workers & Pages → Create Worker →
  把 `scripts/oauth-worker/worker.js` 全文粘贴进去 → Deploy；然后在「设置 → 变量和密钥」里加两个加密变量：
  `GITHUB_CLIENT_ID`、`GITHUB_CLIENT_SECRET`。
- **命令行**：`cd scripts\oauth-worker`，依次执行 `npx wrangler login`、
  `npx wrangler secret put GITHUB_CLIENT_ID`、`npx wrangler secret put GITHUB_CLIENT_SECRET`、
  `npx wrangler deploy`（配置在 `wrangler.toml`）。

部署后 Worker 会有一个 `https://<名字>.workers.dev` 地址，确认第 1 步的 callback URL 和它一致（末尾是 `/callback`）。

**第 3 步：把 Worker 地址写进配置**

把 `static/admin/config.yml` 里的 `base_url` 改成 `https://<名字>.workers.dev`，提交推送。

两个密钥只放在 Cloudflare 的环境变量里，不要写进仓库，也不要发给别人。
只有对该仓库有写权限的 GitHub 账号能登录；仓库是公开的，但后台只能改这个仓库。

> ⚠️ 现在站点还是 HTTP（`http://xccode.me/`）。在线后台会把 GitHub 令牌存在浏览器里，
> 用 HTTP 访问有被截获的风险，建议先把站点切到 HTTPS（GitHub Pages 里给自定义域名开启 Enforce HTTPS）。

## 怎么填内容

后台能改的，下面这些文件也能直接改（后台保存会重写文件，注释会丢失）。

### 1. 首页：`data/home.yaml`

每个区块都是一段数据，整段删掉对应区块就不会渲染。常用字段：

| 区块 | 说明 |
| --- | --- |
| `[hero]` | 巨型字（留空用当前年份）、三个关键词、周围贴纸的位置 |
| `[nums]` | 四个大数字；整段注释掉则自动统计文章 / 分类 / 标签 / 总字数 |
| `[writing]` | 文章区标题与说明；文章列表按月份自动生成 |
| `[projects]` | 项目卡片，每项可填 `name / desc / role / period / url / color / shape` |
| `[stats]` | 年度数据：大号描边数字、彩色标签、12 个月刻度尺（`hot` 最忙月份、`streak` 最长连续月份） |
| `[verdict]` | 椭圆金句：环形文字 `ring`、重复次数 `repeat`、正文 `text` |
| `[bubbles]` | 气泡数字；`auto = true` 时改用标签数量自动生成 |
| `[timeline]` | 时间线，按季度分组 |
| `[top5]` | 精选五篇；`items` 留空则自动取 front matter 里 `featured: true` 的文章 |
| `[dropped]` | 搁置的计划，标题带删除线，可填「真实原因」 |
| `[patterns]` | 复盘卡片 |
| `[skills]` | 年初 / 年末能力对比 |
| `[notes]` | 下一阶段计划，三张彩色卡片 |
| `[closing]` | 结尾文字与按钮 |

颜色可填 `red / yellow / green / pink / blue / orange`，`shape` 可填 `1`–`5`（五种手绘色块）。

### 2. 文章：`content/post/<slug>/index.md`

复制 `content/post/post-template/` 改个名字即可，字段：

```yaml
---
title: 文章标题
description: 一句话摘要，会显示在列表页
slug: my-post
date: 2026-12-28 20:00:00 +0800
categories:
    - 学习笔记          # 决定左侧统计区的圆点颜色
tags:
    - 标签一
featured: true          # 置顶，会进入首页 Top 5
image: cover.jpg        # 可选，封面图，和 index.md 放同一目录
video: https://...      # 可选，视频页面链接
files:                  # 可选，附件
    - name: 讲义
      file: 讲义.pdf
---
```

图片和 `index.md` 放在同一个目录，正文里用相对路径引用：`![步骤一](step-1.png)`。

后台保存的日期不带时区偏移，按 `config/_default/config.toml` 里的 `timeZone`（`Asia/Shanghai`）解析。

目前站内的三篇 `placeholder-0x` 是占位文章，写正文时直接替换或删掉。

### 3. 站点信息：`config/_default/params.yaml`

站名、副标题、简介、页脚版权、文章页开关（目录 / 阅读时长 / 字数 / 封面 / 标签）都在这里。

### 4. 导航：`config/_default/menu.yaml`

`main` 是顶部导航（文章 / 项目 / 关于），`footer` 是页脚链接。页脚只放站内链接，不放邮箱、社交账号和二维码。

归档、分类、标签不放导航，改在「文章」页面左侧作为筛选选项：点一下只看该分类 / 标签 / 月份的文章，
再点一次取消，可以叠加（例如「分类 + 标签」），筛选状态会写进网址方便分享。
筛选器在后台不能改，它由文章自己的分类、标签、发布日期自动生成。

## 现有内容清单

- 文章 4 篇，来自 `E:\MY_Project\笔记\服务器部署\` 的四份资料：
  `开源远程连接工具推荐`、`阿里云服务器部署指南`、`域名部署指南`、`个人网站-第一阶段方案`。
  发布日期取的是资料文件的修改时间，需要调整就在后台改。
- 首页各区块文案在 `data/home.yaml`（后台「首页内容」），已按 2026 年备考和三个开源项目填好。
- 关于我页面在 `content/me/index.md`（旧地址 `/about/` 会自动跳转过来）。
- 贴纸是手绘 SVG（`layouts/_partials/stickers/`），想换成自己的图就把同名文件放进 `assets/stickers/`
  （支持 `svg / png / webp / jpg`），模板会优先使用。
- `content/post/post-template/` 和 `content/quote/quote-template/` 是草稿模板，不会发布；原先基于 Hugo Stack 主题的两篇示例文章仍是
  `draft: true`，需要时删掉这行即可恢复。

## 上线前

1. `config/_default/config.toml` 的 `baseurl` 改成正式地址（GitHub Pages 用 `https://beihai-wxc.github.io/personal-blog/`）。
2. 按「线上登录」配好 OAuth 中转，并把 `static/admin/config.yml` 的 `base_url` 改成实际地址。
3. 页脚版权、站点简介按需修改（`params.yaml`）。
4. 评论与联系入口：当前没有评论，也没有对外联系方式。接入评论时默认开启审核，并保留一个站内联系入口。
5. 统计方案确定后，在页脚或关于页写明数据口径与告知方式，尽量不用 Cookie。
6. 文章源文件进 Git，站点快照与图片库分开备份，至少一份异地，并演练一次从零恢复。
7. 域名注册在自己实名账号下、打开自动续费；境内主机先办备案。

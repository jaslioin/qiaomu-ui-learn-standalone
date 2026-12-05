# 乔木 UI 学习 · 独立网页版

**中文** | [English](#english)

![灵感图库](docs/assets/gallery.png)

> **独立网页版：** 直接在浏览器里学 UI 设计，不需要 Obsidian。包含 13,500+ 真实设计图库、中英双语 UI 词典、44 种风格图鉴和审美测验，还能一键生成「复刻 Prompt」。
>
> **Standalone web edition:** Learn UI design in your browser without Obsidian. Browse 13,500+ real designs, a bilingual UI dictionary, a 44-style atlas and an aesthetic quiz, then copy a replication prompt for your coding agent.

![edition](https://img.shields.io/badge/edition-standalone%20web-2f6f5e) ![license](https://img.shields.io/github/license/jaslioin/qiaomu-ui-learn-standalone)

**本机启动：** 要以 HTTP 服务打开网页，不能直接双击 `index.html`。

### 建置与本机 hosting

需要 Node.js 和 npm。在 repository 根目录执行：

```bash
npm install
npm run web
```

这会建置网页、监听文件变化，并在 `http://localhost:8787` 提供本机预览。

若要建置静态档案并自行 hosting：

```bash
npm run web:build
python -m http.server 8787 --directory web/dist
```

然后打开 `http://localhost:8787`。`web/dist/` 可部署到任何静态 hosting 服务。

网页收藏、点评和测验进度储存在当前 browser 的 `localStorage`；图库缩图需要网络。网页没有 Obsidian 设置页；「插入到笔记」不可用，导出笔记会下载 Markdown 档案。

**本机验收：** `npm run web:build` 与 `npx tsc --noEmit -skipLibCheck -p .` 通过；外掛原始码仍在 `src/`，网页入口以 shim 提供浏览器所需 API。

## 这是什么

做界面，难的往往不是“不会做”，而是“说不出它叫什么、也不知道好的长什么样”。这个插件把学习 UI 的四件事放在同一个标签页里：

| 标签 | 你得到什么 |
|---|---|
| **灵感图库** | 13,561 个真实网页 / 区块 / 动效 / 设计系统，按 184 个分类浏览；悬停分类看中文名；搜索支持中英文分类名和你自己写的标签 |
| **UI 词典** | 62 个界面组件，每个都有可交互的实时标本、正式名称、人话解释、API 速查、AI Prompt 和 Debug Prompt；支持“那个乱闪字母的效果”这种口语搜索 |
| **风格图鉴** | 44 种视觉风格（新拟态、玻璃拟态、野兽派……），每种有标本、识别信号、易混淆对比和可粘贴的风格 Prompt |
| **审美测验** | 看标本猜名字，间隔重复，连对 2 次算掌握，进度自动保存 |

![风格图鉴](docs/assets/styles.png)

## 为什么值得用

- **看得懂也记得住**：不是收藏夹，而是“看图 → 学名词 → 做笔记 → 测验巩固”的闭环。
- **学了就能用（Vibe Coding）**：在任意设计上点「复刻」，生成包含截图、在线预览和做法步骤的 Prompt；页面和区块还能连同 HTML 源码一起复制。技术栈可在设置里改。
- **本机保存学习进度**：收藏、点评和测验进度会保留在当前 browser；导出点评会下载 Markdown。
- **为网页使用调整**：窄屏有响应式布局，卡片与弹窗可直接在 browser 操作。

![灯箱与复刻](docs/assets/lightbox.png)

## 核心能力

| 能力 | 说明 |
|---|---|
| 收藏夹 | 自建合集，卡片上悬停书签即可收藏，右键重命名 / 删除 |
| 复刻 Prompt | 复制 Prompt / Prompt + HTML 源码 / 存成笔记 |
| 点评与笔记 | 5 星评分 + 标签 + 文字，自动保存，一键导出学习笔记 |
| 悬停中文名 | 184 个分类全部带中文翻译，被截断的长名称悬停显示全称 |
| 最近浏览 / 我的点评 | 一键筛选 |
| 键盘友好 | `/` 搜索，灯箱 ← → 切换、Enter 打开原页，测验 1–4 作答 |

## Obsidian 外掛版（上游）

**社区插件（审核通过后）：** 设置 → 第三方插件 → 浏览 → 搜索「乔木 UI 学习 / Qiaomu UI Learn」。

**手动安装 / BRAT：**

```bash
# 1. 从 Releases 下载 main.js、manifest.json、styles.css
# 2. 放进 <你的库>/.obsidian/plugins/qiaomu-ui-learn/
# 3. 设置 → 第三方插件 → 启用「乔木 UI 学习」
```

原始 Obsidian 外掛与其 BRAT 安装说明见上游仓库 `joeseesun/qiaomu-ui-learn`。

## Obsidian 外掛版使用方式

- 左侧栏图标或命令面板：**打开乔木 UI 学习**、**打开 UI 词典**、**打开风格图鉴**、**开始审美测验**。
- 设计卡片 → 灯箱：打开原页 / 收藏 / 复刻 / 复制图片链接或 Markdown / 插入到当前笔记 / 写点评。
- 设置里可选默认打开的标签、笔记文件夹（支持浏览选择）、复刻技术栈，并查看学习统计。

![UI 词典](docs/assets/dict.png)
![审美测验](docs/assets/quiz.png)

## 联网与隐私

插件**没有任何统计或上报**。只在你使用到下面这些功能时才会访问网络：

| 用途 | 域名 |
|---|---|
| 图库缩略图（浏览时按需加载） | `kombai-assets.b-cdn.net` |
| 打开原页 / 设计详情页 / 复制 HTML 源码 | `kombai.com`、`agent.kombai.com` |
| 设置页里的打赏与公众号二维码 | `radio.qiaomu.ai` |

Obsidian 外掛版的评分、点评、收藏夹与测验进度保存在 vault 的 `.obsidian/plugins/qiaomu-ui-learn/data.json`。独立网页版的数据则保存在当前 browser 的 `localStorage`。

## 数据来源与版权

- **灵感图库**的设计目录和缩略图来自 [Kombai Gallery](https://kombai.com/gallery/)，版权归各设计作者与 Kombai 所有；插件只内置名称与索引，图片按需从其 CDN 加载，并非官方产品，与 Kombai 无隶属关系。
- **UI 词典 / 风格图鉴**的英文内容源自 [namethatui.com](https://namethatui.com/)（经 [joeseesun/learnui](https://github.com/joeseesun/learnui) 整理为中英对照），英文原文版权归原作者；中文译文、构建脚本与本插件代码以 MIT 开源。
- “复刻 Prompt”仅供学习参考，请不要照搬原设计的品牌、文案与图片。

如果你是上述内容的权利人并希望调整或移除，请通过 Issue 联系。

## 开发

```bash
npm install
npm run dev          # 监听构建
npm run build        # 类型检查 + 生产构建（输出 main.js）
npm run check-i18n   # 中英文词条必须同步
npm run build:learnui  # 由 vendor/learnui 重新生成词典数据
npm run web          # 网页版：watch + 本机 hosting (localhost:8787)
npm run web:build    # 建置静态网页到 web/dist/
```

结构：`src/`（插件源码）· `data/`（目录与词典数据，构建时打进 `main.js`）· `vendor/learnui/`（词典源数据与标本）· `docs/assets/`（截图）。欢迎提 Issue / PR，见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 关于向阳乔木

- 网站 [qiaomu.ai](https://qiaomu.ai/) · 博客 [blog.qiaomu.ai](https://blog.qiaomu.ai/)
- X [@vista8](https://x.com/vista8) · GitHub [@joeseesun](https://github.com/joeseesun)
- 公众号：**向阳乔木推荐看**（二维码见插件设置页）

License: [MIT](LICENSE)

---

<a name="english"></a>

# Qiaomu UI Learn — Standalone Web

**Standalone web edition:** Qiaomu UI Learn runs in a browser without Obsidian. Explore the Gallery, UI Dictionary, Style Atlas and Aesthetic Quiz in one place.

## Build and host locally

Requirements: Node.js and npm. From the repository root:

```bash
npm install
npm run web
```

This builds the app, watches source files and serves the local preview at `http://localhost:8787`.

To create a static build and serve it locally with Python:

```bash
npm run web:build
python -m http.server 8787 --directory web/dist
```

Open `http://localhost:8787`. The generated `web/dist/` folder can also be deployed to any static hosting provider. Serve it over HTTP; opening `index.html` as a `file://` URL will not work.

Web edition data (collections, ratings and quiz progress) stays in this browser's `localStorage`. Gallery thumbnails require an internet connection. The web edition has no Obsidian settings page; inserting into a note is unavailable, and note exports download Markdown files.

## Obsidian plugin edition (upstream)

The original Obsidian plugin remains in `src/`. For its release and installation instructions, use the [upstream repository](https://github.com/joeseesun/qiaomu-ui-learn).

## Features

**Qiaomu UI Learn** is a standalone browser app for learning UI design. It brings four areas into one place:

| Tab | What you get |
|---|---|
| **Gallery** | 13,561 real pages / sections / animations / design systems across 184 categories; hover a category for its Chinese name; search by category (English or Chinese) and by your own tags |
| **UI Dictionary** | 62 UI components with live, interactive specimens, the official name, a plain-language explanation, an API cheat sheet, and AI / debug prompts. Vernacular search works ("the shuffling-letters thing") |
| **Style Atlas** | 44 visual styles with specimens, recognition signals, "often confused with" comparisons and a pasteable style brief |
| **Aesthetic Quiz** | Guess the name from the live specimen; spaced repetition; mastery is saved |

**Vibe coding:** open any design and press **Replicate** to copy a ready-made prompt (screenshot, live preview, step-by-step approach). For pages and sections you can also copy the prompt together with the page's HTML source, or save it as a note. The tech stack is configurable.

Also included: collections (bookmarks), recent items, ratings + tags + notes with Markdown export, keyboard shortcuts (`/` to search, ← → in the lightbox, 1–4 in the quiz), and a responsive layout.

### Install the upstream Obsidian plugin

- **Community plugins** (once approved): Settings → Community plugins → Browse → "Qiaomu UI Learn".
- **Manual / BRAT:** use the [upstream release](https://github.com/joeseesun/qiaomu-ui-learn/releases/latest) to download `main.js`, `manifest.json`, `styles.css` into `<vault>/.obsidian/plugins/qiaomu-ui-learn/`, or add `joeseesun/qiaomu-ui-learn` in BRAT. All data is bundled inside `main.js`; no extra files are needed.

### Network use & privacy

No analytics or telemetry. The network is touched only when you use these features: gallery thumbnails from `kombai-assets.b-cdn.net`; opening a design / copying HTML source via `kombai.com` and `agent.kombai.com`; the support QR codes on the upstream plugin's settings page from `radio.qiaomu.ai`. In the upstream Obsidian plugin, user data stays in the vault's `data.json`; in this web edition, it stays in the browser's `localStorage`.

### Data sources & credits

The gallery catalogue and thumbnails come from [Kombai Gallery](https://kombai.com/gallery/); the dictionary and style atlas are adapted from [namethatui.com](https://namethatui.com/) via [joeseesun/learnui](https://github.com/joeseesun/learnui) with Chinese translations. Original content remains © its authors; this project is not affiliated with either site. Plugin code and translations are MIT. Replication prompts are for learning — do not copy original branding or copy. Rights holders who want changes or removal: please open an issue.

### Development

`npm install` · `npm run web` · `npm run web:build` · `npm run dev` · `npm run build` · `npm run check-i18n`. See [CONTRIBUTING.md](CONTRIBUTING.md).

By [向阳乔木 (Qiaomu)](https://qiaomu.ai/) · [X @vista8](https://x.com/vista8) · [GitHub @joeseesun](https://github.com/joeseesun) · License: [MIT](LICENSE)

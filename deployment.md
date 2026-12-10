# DocXRouter 主页站点（GitHub Pages）

DocXRouter 的产品主页，纯静态：一个 `index.html` + 一份手写 CSS + 一份原生 JS，**没有构建步骤、没有运行时依赖**，直接推送即可由 GitHub Pages 托管。

内容来自 `docxrouter`（Next.js 站点）的落地页：统一 parse 接口、四个已接入模型的矩阵、高难度元素对照、八类场景与路由架构。设计与品牌沿用同一套令牌（纸面白 / 冷调墨色 / 单一主蓝 `#1668E3`、宋体展示标题、IBM Plex 等宽眉题）。

站点提供**中 / 英 / 日 / 韩四种语言**：中文在根路径（`/`），其余在 `/en/`、`/ja/`、`/ko/`。四版都是独立 HTML 页面，通过 `rel="alternate" hreflang` 互链（含 `x-default`），头部与移动抽屉各有四语切换器；不依赖 JS 切换，禁用 JS 时各版内容都完整可见。

展示标题按语言分字体栈：中文用子集化宋体，英文用西文衬线，日文用 Hiragino / Yu Mincho，韩文用 Nanum Myeongjo / Batang，见 `site.css` 中 `html[lang="..."]` 的 `--serif` / `--sans` 覆盖。日/韩页不预载也不使用宋体子集，因此字体子集仍只按中文页字符生成。

## 目录

```
docxrouter-pages/
├── index.html                 中文主页（全部内容）
├── en/index.html              英文主页（资产引用 ../assets/）
├── ja/index.html              日文主页（资产引用 ../assets/）
├── ko/index.html              韩文主页（资产引用 ../assets/）
├── 404.html                   404 页（样式内联，任意路径深度都能正常渲染，含四语入口）
├── .nojekyll                  关闭 Jekyll，保证下划线开头的文件也能发布
├── assets/
│   ├── css/site.css           站点样式（令牌、文档纸张、代码面板、响应式、英文字体栈）
│   ├── js/site.js             交互：模型切换、代码标签页、复制、抽屉、入场（备注/文案按页面语言取词）
│   ├── fonts/                 按中文页字符子集化的宋体 + IBM Plex latin 子集
│   ├── img/logo.svg           品牌标记
│   └── js/analytics.js        Cloudflare 统计接入（token 一处配置）
└── scripts/build-fonts.mjs    字体子集构建（改文案后重跑）
```

## 本地预览

任选一种，不需要安装依赖：

```bash
# Python
python -m http.server 8848

# 或 Node
npx serve .
```

打开 `http://127.0.0.1:8848/`。

## 字体子集

展示标题使用的宋体是按**本站实际出现的字符**子集化的，两套字重合计约 210 KB。改动文案后重新生成，否则新出现的汉字会回退到系统字体：

```bash
node scripts/build-fonts.mjs
```

脚本默认读取同级目录 `../docxrouter` 的 `node_modules`（`@fontsource/noto-serif-sc` 与 `subset-font`）。目录不同则指定：

```bash
DOCXROUTER_SRC=/path/to/docxrouter node scripts/build-fonts.mjs
```

## 访问统计（Cloudflare Web Analytics）

GitHub Pages 免费版不提供站点级访问日志；仓库的 `Insights → Traffic` 只统计仓库页面浏览与 clone，不代表本站访客。本站使用 Cloudflare Web Analytics（免费、无 Cookie、无需同意横幅）：

1. 登录 Cloudflare Dashboard → **Web Analytics** → **Add a site**，填入 `docxrouter.github.io`（不需要把站点 DNS 接入 Cloudflare 代理）。
2. 复制页面给出的 **beacon token**（形如 `0123456789abcdef0123456789abcdef`）。
3. 打开 `assets/js/analytics.js`，把 token 粘进 `TOKEN` 的引号里，提交推送即可。四语页面共用这一处配置。

token 是公开值（最终会写进页面 DOM），不是密钥，留在公开仓库里没有问题。未填 token、本地预览（`localhost` / `127.0.0.1`）和 Pages 预览域名下，脚本不会加载任何外部资源，不会影响页面性能或本地调试。上线后可看 Pageviews、独立访客、来源、国家与热门路径，也能比较 `/ja/`、`/ko/` 等语言版本的访问量。

## 部署到 GitHub Pages

目标仓库：`https://github.com/docxrouter/docxrouter.github.io.git`

```bash
git init
git add -A
git commit -m "feat: DocXRouter 主页静态站"
git branch -M main
git remote add origin https://github.com/docxrouter/docxrouter.github.io.git
git push -u origin main
```

推送后在仓库 **Settings → Pages** 把 Source 设为 *Deploy from a branch*，分支 `main`、目录 `/ (root)`，保存后一两分钟即可访问。仓库名 `docxrouter.github.io` 属于**组织站点**，上线地址为 `https://docxrouter.github.io/`。

站内链接、样式与字体全部使用**相对路径**，因此放在根域名或子路径下都能正常加载；`404.html` 的返回首页按钮写死了 `https://docxrouter.github.io/`，若改用自定义域名请一并修改。

### 自定义域名

在仓库根目录新增 `CNAME` 文件，内容为域名（如 `docxrouter.example.com`），并在 DNS 里添加指向 `docxrouter.github.io` 的 CNAME 记录，随后在 Settings → Pages 勾选 Enforce HTTPS。

## 维护点

| 想改什么 | 改哪里 |
| --- | --- |
| 首屏文案、数字、按钮 | 四版 `index.html` 的 `.hero` 区块（**改文案记得四语同步**） |
| 控制台里的模型名称/大小/备注 | `assets/js/site.js` 顶部 `MODELS`（note 为 zh/en/ja/ko 四语对象） |
| 请求示例三种语言 | 四版 `index.html` 中 `data-pane="curl\|ts\|python"` 的三段 `<pre>`（代码各版保持一致） |
| 响应示例字段 | 四版 `index.html` 中 `<pre class="res">` |
| 模型卡片与能力矩阵 | 四版 `index.html` 的 `#models` 区块 |
| 元素对照、场景卡 | 四版 `index.html` 的 `#elements`、`#scenarios` |
| 语言切换入口与 hreflang | 四版 `index.html` 头部 `.header-actions` / `.drawer-foot` 与 `<head>` 的 `link rel="alternate"` |
| 配色与字号 | `assets/css/site.css` 顶部 `:root` 令牌；各语言标题字体栈在 `html[lang="..."]` |

模型能力等级沿用源站的判定口径：**专项**（官方明确且为强项）、**支持**（支持但未单列指标）、**未声明**（未公开或未覆盖）。

## 与源码站点的关系

- 本仓库只是**主页**（静态、面向 GitHub Pages）。
- 可交互的解析台、模型广场、示例库在 Next.js 应用 `docxrouter` 中，线上入口：<https://beeocr.com/docxrouter/>。
- 统一 OCR API 由 docmore-server 提供，前缀 `/docxrouter/api/v1`（`/parse`、`/parse/{job_id}`、`/models`、`/files`）。

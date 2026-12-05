# 珠海 · 城市尽头是海

> 参考 [Shopify](https://www.shopify.com/) 的设计语言，为珠海做的一次城市展示设计练习。
>
> **在线预览**：<https://goodguy123456789.github.io/zhuhai-city/> · **帆船版**：<https://goodguy123456789.github.io/zhuhai-city/sail.html> · **全效版**：<https://goodguy123456789.github.io/zhuhai-city/max.html> · **仓库**：<https://github.com/goodguy123456789/zhuhai-city>
> A Zhuhai city showcase built in the visual language of Shopify — dark cinematic canvas, oversized light-weight type, pill CTAs and scroll-driven storytelling.

[![Static](https://img.shields.io/badge/build-none-111111)](#技术栈)
[![Vanilla](https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-vanilla-111111)](#技术栈)
[![Responsive](https://img.shields.io/badge/viewport-375%20%7C%20768%20%7C%201440-2BD9A3)](#验证)
[![Pages](https://img.shields.io/badge/demo-GitHub%20Pages-2BD9A3)](https://goodguy123456789.github.io/zhuhai-city/)
[![axe](https://img.shields.io/badge/axe-0%20violations-2BD9A3)](docs/evidence/verification.json)

![首屏](docs/screenshots/hero.jpg)

## 这是什么

把 Shopify 首页的「卖货叙事」翻译成一座城市的「到访叙事」：

- **首屏**：全屏暗色运动影像 + 96px 细体标题 + 白胶囊按钮 → 换成日月贝蓝调夜景与「城市尽头 / 是海」
- **章节**：三张媒体卡、圆角特色卡、大地图、紫色 AI 区块、彩色图标墙、数据区、宣言、步骤 CTA
- **控件语言**：白胶囊、描边胶囊、下划线文字链、24px 圆角卡、`rgba(255,255,255,.32)` 的灰阶续句
- **交互机制**：滚动进场、导航材质化、数字计数、常驻短片、卡片内嵌 UI

内容、图片、文案、品牌标识全部按珠海重做；这不是 Shopify 的复刻，也没有使用其商标或商业素材。

## 三个版本

| 版本 | 入口 | 差异 |
|---|---|---|
| 经典版 | `index.html` | 顶部导航 + 下拉菜单，页面结构与 Shopify 参考一致 |
| 帆船版 | `sail.html` | 经典版 + 左侧帆船目录：虚线航路随滚动弯曲，小船跟着章节航行，点击文字跳转 |
| 全效版 | `max.html` | 经典版 + 帆船目录 + 「日与夜」「过桥」两次波纹 + 版本链接整屏水波换页 |

三版共享同一套内容、样式和脚本；`sail.html` 与 `max.html` 分别由 `tools/build/make-sail.mjs`、`make-max.mjs` 从 `index.html` 生成，页脚可以在三版之间切换。改完 `index.html` 后重新生成：

```bash
cd tools/build && node make-sail.mjs && node make-max.mjs
```

## 预览

| 章节 | 预览 |
|---|---|
| 三张媒体卡 | ![章节](docs/screenshots/section.jpg) |
| 海岛与交通 | ![海岛](docs/screenshots/islands.jpg) |
| 本地向导 / 行程生成器 | ![向导](docs/screenshots/guide.jpg) |
| 海岛卡组（LeiBox） | ![海岛卡组](docs/screenshots/deck.jpg) |
| 帆船目录版（LeiBox） | ![帆船目录](docs/screenshots/sail.jpg) |
| 全效版 · 日与夜波纹（LeiBox） | ![日与夜](docs/screenshots/daynight.jpg) |
| 大湾区连接 | ![大湾区](docs/screenshots/gba.jpg) |
| 全效版 · 过桥波纹 | ![过桥](docs/screenshots/bridge.jpg) |
| 全效版 · 整屏换页水波 | ![换页](docs/screenshots/page-wave.jpg) |
| 带海声的短片 | ![海声](docs/screenshots/audio.jpg) |
| 珠海相册 + 灯箱 | ![相册](docs/screenshots/album.jpg) |
| 小红书笔记墙 | ![笔记](docs/screenshots/notes.jpg) |
| 真实比例机位地图 | ![地图](docs/screenshots/map.jpg) |
| 全效版 · 纪念品 | ![纪念品](docs/screenshots/keepsakes.jpg) |
| 四段海岸线 | ![手风琴](docs/screenshots/accordion.jpg) |
| 原片 / 海报 | ![对比](docs/screenshots/compare.jpg) |
| 数据与行程卡 | ![数据](docs/screenshots/stats.jpg) |

| 移动端 | 移动端菜单 | 完整长图 |
|---|---|---|
| ![手机](docs/screenshots/phone.jpg) | ![手机菜单](docs/screenshots/phone-menu.jpg) | [查看整页长图](docs/screenshots/full-page.jpg) |

## 亮点

- **15 秒首屏视频**：由两张珠海实拍照片（日月贝、前山河桥）在本地合成，缓慢推近 + 交叉淡入，`prefers-reduced-motion` 时退回静态海报。
- **14 个章节**逐一对位 Shopify 首页的叙事节奏，不是零散拼块。
- **5 个真实开源组件**的源码复用（不是只看演示重写）：
  - [Transitions.dev · Dropdown menu morph](https://transitions.dev/transitions/dropdown-menu-morph/) → 顶部导航面板形变
  - [shadcn/ui · Accordion](https://ui.shadcn.com/docs/components/accordion) → 移动端菜单子项
  - [React Bits · CountUp](https://reactbits.dev/ts/text-animations/count-up) → 55 / 146 / 690 计数
  - [React Bits · BlurText](https://reactbits.dev/text-animations/blur-text) → 章节标题逐字聚焦
  - [Transitions.dev · Streaming text](https://transitions.dev/transitions/streaming-text/) → 行程逐词流式写出
- **可玩的行程生成器**：三天看海 / 两天跳岛 / 三天美食，切换后重新生成路线并流式输出。
- **LeiBox 互动组件**：海岛照片卡组（拖动 / 点击 / 键盘切换）、向导粒子球（idle → thinking → done）、日与夜 / 过桥两次 WebGL 波纹转场，以及帆船版/全效版左侧随滚动航行的目录。
- **带海声的短片**：短片右下角可开关海声，播放/暂停/静音与短片同步；音频为 CC0 录音。
- **整屏水波换页**：全效版点页脚的「经典版 / 帆船版」时，全屏水波扫过、显示目的地再跳转；Esc 可取消。
- **大湾区板块**：40 min 香港、24 h 澳门、60 min 深圳、30 min 江门，附横琴口岸与澳门轻轨横琴线说明。
- **珠海相册**：8 张公开授权实拍，瀑布流 + 灯箱（← → 切换、Esc 关闭），每张附机位与时间。
- **小红书笔记**：4 篇公开笔记的转述与整理，附原笔记链接；配图使用站内实拍，不转载笔记图片。
- **真实比例机位地图**：Natural Earth 10m 海岸线 + Leaflet，真实经纬度与比例尺；可拖拽、滚轮缩放；8 个机位分市区 / 离岛，叠一条 35 km、6 站的一日路线；点数字或列表项看照片。
- **全效版「把珠海带走」**：3 张自制的珠海邮票、5 个悬挂相框、3 张撕边旅行便签；全部用站内实拍与本地排版生成。
- **三档响应式**：1440 / 768 / 375 实测无横向滚动；移动端全屏菜单、手风琴、汉堡切 X。
- **无障碍**：axe 扫描 0 项违规，标题标点规范，键盘可达、Esc 关闭浮层、焦点返回。

## LeiBox 互动组件

用 [LeiBox](https://leibox.pantoria.cn) 的实时组件库按用途检索后接入两个组件（`leibox` skill）：

| 组件 | 位置 | 交互 | 来源与许可 |
|---|---|---|---|
| Card swap / 照片卡组 | 海岛章节「挑一座岛」 | 拖动、点击、Enter 切换；悬停暂停自动轮播 | LeiBox 源码包，上游未附许可；目录标记可再分发，已替换演示照片 |
| Sailing TOC / 帆船目录 | `sail.html`、`max.html` 左侧 | 船随滚动航行、倾斜、尾迹；点击章节跳转；≥1280 显示 | LeiBox 源码包；设计 Emir Ayaz，许可证未单独提供 |
| Image accordion / 四段海岸线 | 相册章节 | MIT · © 2026 Lorenzo Cabra；悬停/点按展开四张照片 |
| Image compare / 原片与海报 | 相册章节 | MIT · © 2026 Lorenzo Cabra；拖动分隔线，同构图对比 |
| Distortion waves / 日与夜 + 过桥 | `max.html` 的「日与夜」与「过桥」两处 | 按「入夜 / 过桥」触发 WebGL2 液体波纹切换照片；再按返回 | MIT · © 2026 Jakub Antalik（distortion-waves@0.1.0） |
| Thinking orb / 粒子球 | 向导卡头像 | idle → thinking（流式生成时）→ done（绿色对勾） | MIT · © 2026 Rayan Selmi（dissolve-ui@0.0.6） |

源码在 `src/components/leibox/`，用 esbuild 打包成浏览器 ESM（`src/vendor/leibox/`）：

```bash
cd tools/build && npm install && npm run build
```

## 技术栈

无框架、无构建、无运行时依赖。

- HTML + CSS + 原生 ES Modules
- 视频：Playwright 录制的 WebM（素材为实拍照片）
- 字体：Noto Sans SC / Inter，自托管 `woff2`（SIL OFL）
- 图标：Lucide SVG，以 CSS mask 着色（ISC）
- 图片：Wikimedia Commons（CC BY-SA / CC0），逐张署名见 [CREDITS.md](CREDITS.md)

## 本地运行

```bash
git clone git@github.com:goodguy123456789/zhuhai-city.git
cd zhuhai-city
node tools/serve.mjs
# http://127.0.0.1:4173/
```

也可以直接双击 `index.html`（本地 `file://` 下视频可能受浏览器策略限制，建议用上面的静态服务）。部署到任意静态托管（GitHub Pages / Netlify / Vercel）即可。

## 页面结构

| # | 章节 | 内容 |
|---|---|---|
| 0 | Hero | 日月贝夜景视频、城市尽头是海、上岛看看、本地人带路 |
| 1 | 珠海不只有海 | 日月贝 / 情侣路 / 拱北莲花路 三张媒体卡 |
| 2 | 一条路串起整座城 | 55km 情侣路 + 白色骑行路线卡 |
| 3 | 出门即海岛 | 船班、通关时长、绿道三条 UI 演示卡 |
| 4 | 沿着海岸线读懂珠海 | 点阵地图 + 船票浮层 |
| 5 | 从渔村到湾区 | 香洲老城 / 横琴 / 唐家湾 |
| 6 | 把行程交给本地向导 | 紫色区块 + 行程生成器 + 视频卡 |
| 7 | 100 种打开方式 | 30 个彩色磁贴、三行漂移 |
| 8 | 湾区速度 海岛节奏 | 行程终端、天气卡、下一班船 |
| 9 | 宣言 | 没有比珠海更适合慢下来的地方 |
| 10 | 数据 | 55km / 146 岛 / 690km + 行程卡 + 浮动照片 |
| 11 | 四季如春 | 夜桥全景 + 气候卡 |
| 12 | 珠海把你照顾得很好 | 引文卡 + 5/40/59 分钟数据行 |
| 13 | 三天够你把珠海走一遍 | 01 看海 / 02 上岛 / 03 吃海鲜 + CTA |
| 14 | 页脚 | 城市 / 海岛 / 实用 / 关于 + 图片许可 |

## 验证

最近一次实测（1440×900 / 768×1024 / 375×812，Chromium）：

| 项目 | 结果 |
|---|---|
| 控制台错误 | 0 |
| 失败请求 | 0 |
| 横向溢出 | 三档 `scrollWidth === clientWidth` |
| 下拉面板 | 900×328，`aria-expanded` 同步，Esc 关闭并复位 |
| 移动菜单 | 全屏覆盖、滚动锁定、手风琴 `data-state=open`、汉堡切 X |
| 行程生成器 | 切换「两天 · 跳岛」输出 2 天并更新标签 |
| 首屏视频 | readyState 4、自动播放、currentTime 递进 |
| 数字计数 | 最终 55 / 146 / 690 |
| 无障碍扫描 | axe 0 violations |
| 站内锚点 | 16 / 16 可达 |
| 海岛卡组 | 点击 → 02 外伶仃岛；触摸 → 02；Enter → 03；键盘与指针均可用 |
| 向导粒子球 | 生成时 thinking，完成后 done，1.6s 回到 idle |
| 帆船目录 | 1440 显示、375 隐藏；点击「数据」跳转 `#stats`（top 64）；active/aria-current 同步；无控制台错误 |
| 日与夜波纹（全效版） | WebGL2 上下文 640×520 建立；点「入夜」→ 夜晚、按钮变「天亮」、状态文案同步；再次点击可逆 |
| 三版差异 | 经典版无目录/波纹；帆船版 6 个章节、无波纹；全效版 8 个章节（含「日夜」「过桥」）+ 两处波纹 |
| 海声 | 点击短片播放：`audio.paused=false`、`muted=false`、音量按钮 `aria-pressed=true`；关闭后暂停 |
| 大湾区 | 四个连接与说明在三版均渲染；1440 两列、560 以下单列 |
| 过桥波纹 | 点「过桥」→ 香港、按钮「回珠海」；再点返回珠海 |
| 换页水波 | 全效版点「帆船版」→ 全屏水波覆盖 375/1440、显示目的地、自动跳转；Esc 取消后留在原页并解锁滚动 |
| 相册灯箱 | 8 张照片；点击打开、→ 切到下一张、Esc 关闭并解锁、焦点回到缩略图；375 两列 |
| 笔记墙 | 4 张笔记卡；外链 `target=_blank rel=noopener`；桌面四列、1024 两列、560 单列 |
| 机位地图 | 真实经纬度/比例尺；鼠标拖拽改变地图位移、滚轮缩放；市区 cluster 点击放大到 14 级显示 1–4；路线开关可移除/恢复 polyline；列表 8 项都能开灯箱 |
| 四段海岸线 | image-accordion 四张照片；悬停/点按展开，键盘可操作 |
| 同构图对比 | image-compare 拖动分隔线；原片与海报同构图 |
| 纪念品 | 3 张邮票、5 个相框、3 张便签；仅全效版，375 宽无横向滚动 |

证据文件：[verification.json](docs/evidence/verification.json)、[behavior-measurements.json](docs/evidence/behavior-measurements.json)、[components-observed.json](docs/evidence/components-observed.json)。设计与参考取证见 [DESIGN.md](DESIGN.md)，独立视觉评审记录（7.1 → 7.3 / 10）见 [visual-review.md](docs/evidence/visual-review.md)。

## 目录

```
index.html              经典版入口
sail.html               帆船版（由 make-sail 生成）
max.html                全效版（由 make-max 生成）
src/sail-toc.js         帆船目录适配：航路、船、尾迹、章节绑定
src/styles.css          设计令牌、布局、动效、响应式
src/main.js             导航、进场、画中画、锚点
src/planner.js          行程生成器
src/album.js            相册灯箱
src/real-map.js         真实比例地图 + 一日路线
assets/map/             裁剪后的 Natural Earth 海岸线
assets/vendor/leaflet/  Leaflet 1.9.4（BSD-2）
src/components/         五项源码复用 + LeiBox 适配
src/components/leibox/  LeiBox 源码（card-swap / thinking-orb）
src/vendor/leibox/      打包后的浏览器 ESM
assets/img|video|fonts|icons
tools/serve.mjs         本地静态服务
tools/build/            esbuild 打包、make-sail / make-max 生成脚本
docs/screenshots/       README 用截图
docs/evidence/          验证 JSON 与评审记录
DESIGN.md               设计取证与实现说明
CREDITS.md              摄影作者与许可
assets-plan.json        素材计划与组件复用登记
```

## 组件与自建说明

- 地图底图：Natural Earth 1:10m land（public domain），按 113.0–114.3E / 21.6–22.8N 裁剪并简化；Leaflet 1.9.4（BSD-2-Clause）本地托管，无第三方瓦片请求。

- `image-accordion`、`image-compare` 使用 LeiBox 的 MIT 源码（Lorenzo Cabra），已按站点深色主题覆写阴影样式。
- 邮票、悬挂相框、撕边便签为自建实现：原 LeiBox 组件（perforated-stamp-cards / hanging-art-gallery / crumpled-paper）不可再分发或未附独立许可，未复制其源码与插画；邮票画面由站内实拍 + 本地排版生成。
- 机位地图为自绘 SVG 示意图，不追求地理精确。

## 内容来源

- 相册照片：Wikimedia Commons，拍摄者与许可见 [CREDITS.md](CREDITS.md)。
- 小红书笔记：只做内容转述与整理，不使用笔记配图；原笔记链接在页面与 CREDITS 中保留。

## 素材与许可

- **摄影**：Wikimedia Commons，CC BY-SA 3.0/4.0 或 CC0；作者与许可见 [CREDITS.md](CREDITS.md)。下载后仅做裁切、亮度/对比与色调调整。
- **视频**：由上述照片本地合成，不含第三方影像素材。
- **字体**：Noto Sans SC、Inter（SIL Open Font License 1.1）。
- **图标**：Lucide（ISC）。
- **音效**：海声来自 Wikimedia Commons `On a pebble beach.ogg`（Public domain）。
- **LeiBox 组件**：Card swap、Sailing TOC（LeiBox 源码包，上游未附许可）、Thinking orb（MIT · Rayan Selmi）与 Distortion waves（MIT · Jakub Antalik）；详见 [CREDITS.md](CREDITS.md)。
- **代码**：本仓库未附开源许可证，默认保留所有权利；如需 MIT / Apache-2.0 可在仓库添加 `LICENSE`。
- 本项目为设计练习，与 Shopify Inc. 无关联，不使用其商标与商业素材。

## 已知限制

- 首屏视频约 9 MB（本地合成，未做多码率自适应）；移动端建议按需替换为静态海报。
- 城市数据（岛屿数量、海岸线、通关时间）取自公开资料，为展示用近似值。
- 原文中的价格、船班为示意，出行前请以官方信息为准。
- 自动化 A 模式证据台账未补齐到完整门禁；已完成的取证与实测以 `docs/evidence/` 与 `DESIGN.md` 为准。

## English

A single-page Zhuhai showcase that borrows Shopify's visual grammar — black canvas, oversized light-weight display type, white pill CTAs, 24px feature cards and scroll-driven motion — while replacing the commerce story with a coastal city story. Built with vanilla HTML/CSS/JS, no build step. Five open-source components are genuinely reused (Transitions.dev, shadcn/ui, React Bits). Photography is CC BY-SA/CC0 from Wikimedia Commons, credited in [CREDITS.md](CREDITS.md). Not affiliated with Shopify.

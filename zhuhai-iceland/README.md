# 珠海 · 城市门户

> **这是重构副本**：本目录（`zhuhai-iceland-unslop/`）从 `zhuhai-iceland/` 复制而来，按 [unslop](https://github.com/heydamir/unslop) 的方法做了一轮工艺层重构，并把「吃、喝、骑」版块的来源换成真实的小红书原帖。**原版 `zhuhai-iceland/` 未改动**，两版可并排对比。

> 以 [Inspired by Iceland](https://www.inspiredbyiceland.com/) 的视觉语言重做的珠海城市展示站。
> 五列门户、巨幅浅色标题、纸面章节、轨道卡片、巨型页脚字标——主题、图片、文案与交互全部按珠海重新组织。

![门户](docs/screenshots/home-1440.png)

```
node tools/serve.mjs      # → http://127.0.0.1:4177/
```

无构建、无框架、无运行时依赖：HTML + CSS + 原生 ES Module。

## 两个页面

| 页面 | 入口 | 内容 |
|---|---|---|
| 门户 | `index.html` | 五列门户（海岛/老城/风味/人文/新城）、风味视频卡、看看珠海的（词语轮播 + 六张故事卡）、**把珠海寄给你（三张实拍明信片）**、146 座岛红色故事卡、**黄昏带**、巨型页脚 |
| 城市页 | `visit.html` | 首屏媒体上升、五个入口、五个章节（含数据行）、四季标签、**海边的时间（两张对幅）**、**三张主题地图 + 小红书笔记**、故事轨道、红色 CTA 条、**帆船航线读数**、页脚 |

![门户悬停](docs/screenshots/gate-hover.png)

## 好玩的部分（LeiBox 实时组件库）

按「先看目录再取源码」的方式，从 [LeiBox](https://leibox.pantoria.cn) 下载了两个组件并接入：

| 组件 | 位置 | 做了什么 | 保留了源码里的什么 |
|---|---|---|---|
| **帆船滚动目录**（sailing-toc） | 城市页左下角 | 读长页时，一艘小船沿虚线航路随章节航行：船身随滚动速度倾斜、停船时有轻微起伏，右侧显示当前章节，点 01–05 直接跳转；离开章节区自动淡出 | 船体 SVG 路径、尾迹椭圆、虚线航路、按章节定位与点击跳转 |
| **齿孔邮票卡片**（perforated-stamp-cards） | 首页「把珠海寄给你」 | 三张带齿孔的明信片：情侣路的落日、前山河的夜色、日月贝的亮灯十分钟；悬停时纸面倾斜、高光跟随指针，键盘可聚焦 | 齿孔遮罩、纸面高光、弹簧倾斜、`cards` 选项与三卡结构 |

两个组件都保留了 LeiBox 源码声明与设计参考署名（Emir Ayaz / @devxnuj），运行时用 `tools/build-leibox.mjs`（esbuild）打包成浏览器 ESM；记录见 `assets-plan.json` 的 `leibox_components`，取证明细见 `ref/components-observed.json`。

![明信片](docs/screenshots/postcards-1440.png)

![帆船航线](docs/screenshots/sail-toc.png)

## 浪漫的实拍照片

新增 5 张实拍照片，全部来自 Wikimedia Commons 的授权图（署名见 [CREDITS.md](zhuhai-iceland/CREDITS.md)）：

- **爱情邮局灯塔**：白色灯塔立在长堤尽头，深蓝天空，放进 01 号明信片；
- **前山河夜色**：亮灯的斜拉桥与水面倒影，放进 02 号明信片；
- **日月贝夜景**：暖金色贝壳浮在深蓝夜色里，放进 03 号明信片；
- **珠海渔女**：雕像立在礁石上，替换了首页轨道里原来配错的「渔女」卡图；
- **黄茅海黄昏**：粉橘色天空、远处桥灯与村庄灯火，做成页脚前的全幅黄昏带「海边的晚上，风是暖的。」；
- **外伶仃落日 / 金湾夜色**：城市页新增「海边的时间」对幅——18:52 落日在水面铺一条金路，20:40 金湾艺术中心把整座建筑倒着再亮一遍。

素材从 22 张候选里挑出（候选池 1812 张、完整清单见 `ref/photos-romance/manifest.json`）。与参考站一样，这些照片只做裁切与统一的对比度/饱和度调整，不重绘、不合成；按 CC BY-SA 需以同协议共享这些改编图，说明见 CREDITS。

![黄昏带](docs/screenshots/dusk-band.png)

## 与参考站的对应

| 参考站（实测） | 本站 |
|---|---|
| 五列 288px 门户，列间 1px 线，底部 32px 标签 | 同结构，标签换成中文；列宽 `flex:1 1 20%` |
| 悬停：整块场域色与文字色随该栏切换（原站 h1 实测：Business 红、Work 薄荷、Study 靛、Culture 浅紫） | 五栏各一套深色「场域 + 文字」：海靛 / 赭 / 橄榄 / 紫 / 青，背景 0.7s、文字 0.45s 过渡 |
| 悬停：媒体面板压在标题之上，遮住标题左端 | 悬停栏 `z-index` 高于标题，媒体宽 231，第 3–5 栏悬停时自然遮住标题左端 |
| 悬停：56px 竖排标题条 + 底部说明向上生长 | 同机制；竖排改为拉丁大写、`vertical-rl` + `rotate(180deg)` |
| 载入阶梯：文字 → 场域色 → 标志（≈300/520/720ms） | `.field-wash` + `fade-up` + 标志最后 |
| 内页首屏视频自下而上揭示 | `.rise-clip`（`clip-path` inset 0 0 100% 0 → 0，1.15s） |
| 纸面 4 条 1px 参考线（x=304/328/375/399） | `.guides` 同位置同色 |
| 巨幅标题 + 等宽微标签 + 英文字段 | 中文标题按字面重算字号，显示字改为宋体（见下） |
| 卡片 256×520、轨道箭头 30×30 | 同尺寸、同箭头位置 |
| 无滚动进场、无视差、无 WebGL | 同样不加 |

## 字体与配色

| 层 | 用途 | 选择 |
|---|---|---|
| 显示字 | 门扉大字、章节标题、字标、引文 | **Noto Serif SC 700/900**（宋体，笔画对比带出书页感） |
| 正文 | 段落、按钮、导航、卡片标题 | Noto Sans SC 400/700 |
| 拉丁 | `ZHUHAI`、数字 | Archivo 700/900 |
| 微标签 | 时间、序号、坐标 | Fragment Mono 400 |

- 场域 `#14406F` 深海靛、纸面 `#F3EFE4` 暖纸、显示字 `#B7C4DC` 雾蓝；强调色从酸绿改为 **沙金 `#E5C87B`**，警示色从亮红改为 **陶红 `#C2543C`**。
- 小字最深一级压到 `#586880`（10px 微标签约 4.7:1），大标题压场域色约 6:1。
- 字体经 Google Fonts 取**仅含本站字形**的子集，自托管 9 个 woff2（约 1.2 MB）。

## 交互

- **门户悬停**：五列各自揭示媒体（视频，悬停才播放）、竖排英文名、说明与箭头；键盘聚焦同样触发。
- **移动端门户**：375 宽下变为单开列表面板，背景随展开项切换。
- **词语轮播**：卡片下方 128px 窗口里竖向循环「海岛/老城/风味/人文/新城/潮汐/渔火」，速度随滚动速度变化（React Bits ScrollVelocity 竖轴化）。
- **故事轨道**：上一则/下一则（embla 吸附），按钮带 tooltip。
- **四季标签**：四个面板切换，支持方向键 / Home / End。
- **三张主题地图**：美食 / 酒鬼 / 骑行三个 tab，底图是真实的 OpenStreetMap 栅格瓦片（Leaflet），可拖拽平移、按钮缩放、点击地图后启用滚轮；切 tab 时地图点位与右侧小红书笔记一起换。
- **点位联动**：点右侧点位，地图飞到该点并开气泡；点位 01–0N 与图上的编号一一对应。
- **帆船目录**：页面左下角的小船随滚动沿虚线航行，点 01–05 跳章。

## 五项源码复用（每页 ≥5）

| 组件 | 来源 | 许可 | 用在哪 |
|---|---|---|---|
| Tabs | shadcn/ui（Radix） | MIT | 城市页四季 |
| Carousel | shadcn/ui + embla 8.6.0 | MIT | 两页故事轨道 |
| Tooltip | shadcn/ui（Radix） | MIT | 轨道箭头、地图点 |
| Accordion | shadcn/ui（Radix） | MIT | 首页移动端门户 |
| Badge | shadcn/ui | MIT | 卡片「最新」 |
| ScrollVelocity | React Bits | MIT + Commons Clause | 两页词语轮播 |

源码在 `ref/components/`，适配实现见 `src/js/components/`，逐项记录见 `assets-plan.json` 的 `component_reuse`。

## 验证（2026-12-05，Chromium，DPR 1）

| 项目 | 1440×900 | 768×1024 | 375×812 |
|---|---|---|---|
| 横向溢出 | 0 | 0 | 0 |
| 控制台错误 | 0 | 0 | 0 |
| 页面高度 | 5921 / 9197 | 5078 / 12093 | 5698 / 9370 |

（宽度列的两个数字依次为 `index.html` / `visit.html`。）

交互实测（`ref/shots/interact/interaction-report.json`）：

| 项目 | 结果 |
|---|---|
| 门户悬停第 3 列 | 媒体 opacity 1、`video.readyState=4` 且 `paused=false`、竖排标题与说明 opacity 1 |
| 点击第 3 列 | 跳转 `visit.html#taste` |
| 四季：点击「秋」 | `aria-selected` 与面板同步，图片与说明切换 |
| 四季：方向键 | 焦点在「春」按 → 切到「夏」 |
| 轨道「下一则」 | 卡片 x 464 → 144 |
| 地图点 hover | tooltip `state=open`，文案「东澳岛 · 船程 40 分钟」 |
| 连起一条路线 | 1 条航线点亮 |
| 词语轮播 | transform 由 −244.14px 推进到 −278.97px |
| 移动端点击第 3 行 | 面板展开、背景图切到第 3 张、`aria-expanded` 同步 |
| 帆船航线读数 | 点 04 跳到 `#culture`（top=0），当前章节同步为「人文」；到页尾 opacity 归 0 |
| 齿孔明信片 | 悬停 `card-slot` 倾斜、`tabindex=0` 可聚焦；三张照片与文案由 `cards` 选项注入 |

证据：`ref/recon/`（参考站实测）、`ref/shots/`（成品截图与交互报告）、`ref/animation/`（参考站逐帧）、`ref/components-observed.json`（组件节点实测）。

## 独立评审

`ref/reviews/round-1.md`：独立视觉评审（只读取证，实测三档视口与全部交互）给出 **7.2 / 10**（层级 7.5、构图 7.0、色彩 6.5、动效 8.0、细节 7.0），提出 8 条必修问题（首屏标题被媒体切断、移动端 hero 短 90px、地图 pin 偏移 21px、悬停标题对比 1.51:1、风味卡酸绿标题 2.0:1、红色卡正文 inline 失效、导语 151px、跑马灯半截字）。已按一批集中修改并复验，逐条记录见 `ref/reviews/round-1-fixes.md`。

评审明确保留的部分：五列门户 + 悬停揭示机制、三档页边距与卡片几何（256/232/214 × 520/470/430）、场域色/纸色/页脚字标的角色关系。

## 目录

```
index.html / visit.html
assets/css/         tokens.css · site.css · home.css · visit.css
assets/js/vendor/   embla-carousel.umd.js · leibox-stamp-cards.js
assets/css/vendor/  leaflet.css（Leaflet 1.9.4，MIT）
assets/img|video|poster|fonts|icons
src/js/             home.js · visit.js · gate.js · postcards.js · sail-toc.js · maps.js
src/js/components/  ui.js（Tabs/Carousel/Tooltip/Accordion/Badge）· scroll-velocity.js
src/components/leibox/  sailing-toc · stamp-cards（LeiBox 源码）
tools/              serve.mjs · build-assets.mjs · build-fonts.mjs · build-icons.mjs · build-credits.mjs · build-leibox.mjs
ref/                参考取证、组件源码、逐帧、截图、评审
docs/screenshots/   README 用截图
DESIGN.md           参考实测、令牌映射、中文排版适配、机制与差异
CREDITS.md          照片、字体、图标与组件许可
assets-plan.json    素材计划、按页源码复用、LeiBox 组件记录
```

## 重建素材

```bash
node tools/build-assets.mjs   # 裁切/调色 31 张照片 + 用 ffmpeg 合成 7 段无声循环视频
node tools/build-fonts.mjs    # 取仅含本站字形的字体子集
node tools/build-icons.mjs    # 把 Lucide SVG 内联成 sprite
node tools/build-credits.mjs  # 重新生成 CREDITS.md
node tools/build-leibox.mjs   # 把 LeiBox 组件源码打包成浏览器 ESM
```

## 已知限制

- 摄影来自 Wikimedia Commons（CC BY-SA / CC0），为 2015–2026 年的实拍，个别照片与今天的景象可能有差异；逐张署名见 `CREDITS.md`。
- 视频由照片合成，不是实拍影像；门户视频仅悬停播放，`preload="none"`。新增的三张明信片与黄昏带是**实拍静态照片**，不是合成影像。
- 海报时间（19:42 / 20:15 / 21:06 / 19:20）是排版用的说明性时刻，不是照片的 EXIF 拍摄时间。
- 海图已换成**真实的 OpenStreetMap 底图**（Leaflet + OSM 栅格瓦片），比例与坐标真实、可拖拽缩放；但**点位是公开资料里的大致位置**，不用于导航。笔记卡里的作者、点赞数是**示例数据**，照片是本站已授权的实拍，不是从平台抓取的帖子。
- 底图瓦片走网络（`tile.openstreetmap.org`），离线时地图会变成空白底板、点位仍在；署名按 OSM 要求放在图内右下角。
- 参考站的字体 `Stafir Sans Display Bold` 为定制字体，本站未使用；中文/拉丁分别用 Noto Sans SC 900 与 Archivo 900 替代，观感与原文并非逐字一致。
- LeiBox 的两个组件：`sailing-toc` 目录未附独立许可、`perforated-stamp-cards` 注明「再分发许可尚未核实」，本站仅在本地练习项目中使用并保留源码声明与设计署名；若要公开发布，需先向 LeiBox 确认再分发条款。
- 自动化 v36 证据台账（`ref/a-reference.json` 的 source/prototype/paired 门禁）未跑通：工具要求按原站 discovery 全量逐条回放并附 `planSha256`，本次只对两页做了实测取证。已完成的实测与截图见 `ref/`，门禁结论见 `ref/reviews/`。

## 第三个动效组件：TextLoop（React Bits）

首页页脚之前有一条「环带」，城市页页脚之前有一条细线跑马灯——用的是 [React Bits](https://reactbits.dev) 的 `TextLoop`。

原版是 React 组件，这个站没有构建步骤，所以做了**原生移植**（`src/js/text-loop.js`，约 480 行），保留全部 props 与 SVG textPath 结构，只把 React 状态换成直接操作 DOM：

| 原版 | 这里 |
|---|---|
| `useState` 存路径长度与重复次数 | 模块内变量 + `setTexts()` |
| `useLayoutEffect` 测量 | `doMeasure()`，`document.fonts.ready` 后再测一次 |
| `gsap.ticker` 驱动 | 同一套 ticker；**gsap 缺失时退回 requestAnimationFrame** |
| `gsap.to` 做 hover 缓动 | gsap 在就用 gsap，不在就手写 power2 缓动 |

用法：

```js
import { mountTextLoop } from './text-loop.js';

mountTextLoop(el, {
  text: '百岛之城 浪漫之都 珠海',
  shape: 'wave', curviness: 64,
  ribbon: true, ribbonColor: '#14406f', ribbonWidth: 96,
  fontSize: 58, letterSpacing: 3, uppercase: false,
  edgeFade: 0.35, draggable: true, scrollBoost: 420, pauseOnHover: true,
});
```

两处用法不同：

- **首页**（门扉之下、纸面开头，五列往下滚第一屏就是它）：`wave` + 深蓝缎带 + 白字，可拖动，滚动会加速（`scrollBoost`），鼠标停住会停。
- **城市页**：`line` + 描边字 + 斜置 2.4°，反向慢速，只做质感不抢注意力。

`gsap.min.js` 已 vendor 到 `assets/js/vendor/`（71 KB），只有这一处用到。

**形状开关**：首页环带下面有一排按钮，可以直接切换 `wave / circle / infinity / arch / line`，另加「双带交叉」「描边」「缎带」三个开关；切换时做的是销毁重建，不刷新页面。

- 圆环与无限形状周长短，会自动换成短句「百岛之城 ✦ 浪漫之都」、字号 38、缎带 72，并把舞台高度放大到 `clamp(240px, 40vw, 580px)`，否则环会被裁掉。
- 舞台用 `height: clamp(180px, 30vw, 430px)` + `overflow: hidden` + 绝对定位居中，让**布局盒等于可见区域**——早期用负 margin 压高度，透明区会盖住下面的按钮，点不动。

## 开场下潜（2026-12-06 追加）

首页打开时先自动播一段 5 秒左右的「渔女 → 穿水 → 水底」，播完（或点击/滚动/Esc 跳过）才露出门扉。

| 部分 | 做法 |
|---|---|
| 画面 | `assets/video/intro-dive.mp4`：即梦 Seedance 2.5 首尾帧生成——首帧是珠海渔女石雕（公有领域照片，Brücke-Osteuropa），尾帧是上一版的水底画面，中间由模型补出镜头下水 |
| 节奏 | 先在渔女全景上停 0.7 秒，再以 0.9× 速度播放下潜，避免一上来就出画 |
| 收尾 | 淡出 0.55s 后整块移除，同时给 `<html>` 加 `is-ready`，门扉的五列入场动画这时才开始 |
| 跳过 | 点击任意处 / 滚动 / Esc / 空格 / Enter，都可以立刻结束 |
| 只播一次 | `sessionStorage` 记 `zhuhai-intro-seen`，同一次会话内返回首页不再播 |
| 兜底 | `prefers-reduced-motion` 直接跳过；自动播放被拦、视频报错、9 秒超时都会放行，不会把页面锁死 |

代码在 `src/js/intro.js`，样式在 `assets/css/intro.css`。

# 珠海 · 城市展示 — 设计与实现说明

参考主站：<https://www.shopify.com/>（2026-12-04 现场侦察，1440×900）
交付：单页城市展示站，`index.html`，可直接静态托管。

## 1. 参考取证摘要

侦察由 `scripts/start-reference.mjs` 登记并实际打开主站，原始记录在 `ref/scout/`（220 个站内发现项、3 个滚动状态、DOM/样式/资源/截图）。补充深采记录在 `ref/recon/`：13 张整页滚动截图、结构 JSON（区块、标题、按钮、视频、字体、计算样式）与色彩采样。

实测的设计语言（计算值，来自 `ref/recon/home-structure.json`）：

| 角色 | 原站实测 | 本站对应 |
|---|---|---|
| 画布底色 | `#000` / 区块 `rgb(2,9,10)` | `#000`，区块 `#02090A` |
| 超大标题 | 96px / 103.68 行高 / 300 字重 / -1.92px 字距 | `clamp(56px,7vw,96px)` / 300 / -0.03em |
| 章节标题 | 56px（区块）/ 64px（居中宣言）/ 44px（卡片） | 56 / 70 / 44，`clamp()` 缩放 |
| 正文 | 16px / 24 行高，颜色 60% 白 | 16–18px / 1.62，`rgba(255,255,255,.58)` |
| 内容栏 | 1440 视口内 1260 宽，左右 90px | `--max:1260px`，`--pad:clamp(20px,6.25vw,90px)` |
| 导航 | 高 72px、透明渐变、滚动后深色模糊 | 72px，`.is-scrolled` → `rgba(4,6,8,.78)` + `blur(14px)` |
| 主按钮 | 白底黑字胶囊、radius 9999、高 44、16px/550、hover 仅变色 | 48px 白胶囊，hover `#e6e6e6`，无位移 |
| 次按钮 | 描边胶囊（1px 半透明） | `.pill--outline` 同构 |
| 特色区块 | 绿色渐变圆角卡 24px：`rgb(11,50,41)` → `rgb(4,30,24)` | `#0E3B2F → #04100C`，radius 24 |
| Sidekick 区块 | 紫色 `rgb(44,0,127)` | `#2C007F` 渐变 |
| 开发者区块 | 深蓝 `rgb(0,10,30)` | `#000A1E` |
| 文案手法 | 主句白 + 续句 35% 白（"Sell everywhere… / Online and in person."） | `.dim` 续句，`rgba(255,255,255,.32)` |
| 媒体 | 全屏视频首屏、卡片内嵌产品 UI、浮动小视频 | 本地合成视频、CSS 绘制的船票/行程 UI、右下角"为什么是珠海" |

## 2. 核心动效判断（core_motion = required）

原站无 canvas/WebGL，14 个 `<video>` 承担"会动的画面"：首屏人物视频、卡片内的产品演示、区块里的地球与城市灯光、右下角常驻短片。决定辨识度的是**视频驱动的暗色叙事 + 滚动进场编排 + 常驻画中画**，而不是三维场景。

本站对应实现：

| effect | 行为 | 实现 | 证据 |
|---|---|---|---|
| `hero-film` | 首屏 15.2s 慢推近 + 双镜头交叉淡入，自动播放/循环/静音 | `assets/video/hero-loop.webm`（1600×900，由两张实拍照片合成）+ poster | `ref/behavior-measurements.json` → `load.video`（readyState 4、paused false、t0→t1 递进） |
| `nav-materialize` | 滚动 24px 后导航从透明渐变变为深色模糊条 | `.nav.is-scrolled`；`backdrop-filter` | 同上 `scroll.before/after` |
| `text-resolve` | 标题逐字 blur→clear 进场 | BlurText 适配（三段关键帧） | `scroll.reveal`（0.9s，`cubic-bezier(.22,1,.36,1)`） |
| `stat-count` | 数字滚动到视口时 2s 计数 | CountUp 适配（cubic-bezier 表） | `ref/components-observed.json` `/nodes/2` |
| `pip-loop` | 滚动过首屏后右下角出现常驻短片，可暂停/关闭 | `<video>` + `.pip.is-in` | `ref/verification.json` 截图 |
| `tile-drift` | 三行彩色磁贴缓慢横向漂移，hover 暂停 | CSS marquee + JS 复制轨道 | 截图 `shots/desktop-07.png` |

`prefers-reduced-motion`：关闭视频、进场、计数与漂移，直接呈现海报与静态文案（`src/styles.css` 末尾）。

## 3. 页面结构（Shopify 章节 → 珠海章节）

| # | Shopify 原站 | 本站 | 说明 |
|---|---|---|---|
| 0 | 全屏人物视频 + 巨型标题 + 双 CTA | 日月贝蓝调视频 + "城市尽头 / 是海" + 主 CTA + 本地人带头像胶囊 | 保持同一构图：左侧文字、右侧主体、底部微型提示 |
| 1 | Sell everywhere…（三张媒体卡） | 珠海不只有海（日月贝/情侣路/横琴） | 保留白+灰双句标题与 3 卡等比布局 |
| 2 | 绿色圆角卡 + 浮动产品卡 | 一条路串起整座城 + 白色骑行路线卡 | 保留 24px 圆角、白卡浮层、下划线链接 |
| 3 | Show up everywhere（3 张 UI 演示卡） | 出门即海岛（船班/一小时圈/绿道） | UI 由 HTML/CSS 绘制：船票、通关时长、环线折线 |
| 4 | Grow around the world（大地图卡） | 沿着海岸线读懂珠海（点阵地图 + 船票） | 保留地图浮层、船票、左下文案块 |
| 5 | For anyone…（3 张人物卡） | 从渔村到湾区（香洲/横琴/唐家湾） | 3 列照片 + 标题 + 一句说明 + 居中描边胶囊 |
| 6 | Sidekick 紫色区块 | 把行程交给本地向导 | 紫色渐变、双卡：可交互行程生成器 + 视频卡 |
| 7 | App Store 彩色图标墙 | 100 种打开方式 | 3 行彩色磁贴 + Lucide 图标 + 漂移 |
| 8 | Hyperdriven by AI（终端面板） | 湾区速度 / 海岛节奏（行程终端） | 终端窗口 + 天气卡 + 下一班船 + 紫色光球 |
| 9 | There's no better place…（居中宣言） | 没有比珠海更适合慢下来的地方 | 绿色全宽、居中两行 |
| 10 | Checkout + 15% / 250M+ 数据 | 情侣路 55km / 146 岛 / 690km + 行程卡 + 浮动照片 | 大数字 + 绿色小标签 + 左边线引文 |
| 11 | Rock steady（地球） | 四季如春 / 风雨有时（夜桥 + 气候卡） | 全宽图像 + 半透明信息卡 + 右侧文案 |
| 12 | Shopify has your back（Capital） | 珠海把你照顾得很好（引文卡 + 边框数据行） | 左图 + 悬浮引文、右侧带左边线的数据行 |
| 13 | Build fast（步骤 + CTA） | 三天够你把珠海走一遍（01/02/03） | 左双图 + 右编号步骤 + 白胶囊 |
| 14 | 四栏页脚 | 城市/海岛/实用/关于 + 图片许可 | 保留四栏与底部细线 |

## 4. 交互动效清单

1. 导航下拉：按钮表面 morph 成面板（宽度/高度/圆角 350ms `cubic-bezier(.34,1.25,.64,1)`），内容以 slide+blur 淡入；Esc / 外点关闭，焦点回到触发器。
2. 移动端菜单：全屏抽屉 + 手风琴子菜单（`aria-expanded` + `data-state`，grid-rows 0fr→1fr）。
3. 行程生成器：三个偏好 chip，切换后逐条"流式"写出 2–3 天路线（word-by-word blur 解决）。
4. 数字计数：55 / 146 / 690 进入视口时 2s 计数。
5. 右下角短片：滚动过 0.9 屏出现，可播放/暂停/关闭；关闭后本次会话不再出现。
6. 卡片 hover：图片 1.03 慢缩放（1.2s），按钮仅变色、无位移；链接下划线加深。
7. 磁贴漂移：hover 暂停。

## 5. 五项源码复用

见 `assets-plan.json` → `component_reuse`，实际运行节点见 `ref/components-observed.json`：

| 组件 | 来源 | 落地 | 运行位置 |
|---|---|---|---|
| Dropdown menu morph | Transitions.dev | `src/components/dropdown.js` | 顶部「城市/海岛/人文/行程」 |
| Accordion | shadcn/ui（MIT） | `src/components/accordion.js` | 移动端菜单子项 |
| CountUp | React Bits（MIT+Commons Clause） | `src/components/countup.js` | 数据区 55/146/690 |
| BlurText | React Bits | `src/components/blurtext.js` | 所有章节标题 |
| Streaming text | Transitions.dev | `src/components/streamtext.js` | 向导卡行程输出 |

### 5.1 LeiBox 互动组件（2026-12-05 追加）

用 `leibox` skill 的实时目录检索后接入两个组件，保留现有设计语言，只在已有章节里增加局部互动：

| 组件 | 机制 | 落点 | 验证 |
|---|---|---|---|
| Card swap（照片卡组） | 指针拖动带橡胶带位移，松手按距离/速度切换；点击与 Enter 也可换牌；悬停暂停自动轮播 | 海岛章节「挑一座岛」，4 座岛 | 点击 01→02、触摸 02、Enter 03；计数与说明同步 |
| Thinking orb（粒子球） | 180 球面粒子在 idle / thinking / done 间形变，颜色取站点强调色 | 向导卡头像 | 生成时 thinking，完成 done，1.6s 回 idle；axe 无新增违规 |

源码 `src/components/leibox/`，`tools/build/build.mjs` 用 esbuild 打包到 `src/vendor/leibox/`；Shadow DOM 内部背景改为透明以融入暗色页面。许可：LeiBox 源码包（上游未附许可，目录标记可再分发）与 MIT（Rayan Selmi）。

### 5.2 帆船目录版（2026-12-05 追加）

`sail.html` 是同一内容的第二个版本，只替换导航层：左侧固定一条 84px 宽的航路，6 个章节（城市/海岛/人文/向导/数据/行程）沿虚线分布，一只纸帆船随滚动在章节间移动，船身带 roll/yaw 倾斜与两层扩散尾迹；点击竖排章节名跳转。

实现为 LeiBox `sailing-toc` 的适配（`src/sail-toc.js`）：保留原组件的航路弯曲公式（船心附近向右鼓出）、弹簧跟随（180/24 参数）、滚动速度驱动的倾斜与尾迹扩散、active 链接位移；去掉它的 600×918 独立演示面、示例文章与内部滚动容器，改为绑定 `window.scroll` 与本站的 section 锚点。`sail.html` 由 `tools/build/make-sail.mjs` 从 `index.html` 生成，避免两份内容手工漂移。

### 5.3 日与夜 · WebGL 波纹转场（2026-12-05 追加）

`max.html`（全效版）中的 `#daynight` 区块用 LeiBox `distortion-waves`（MIT，Jakub Antalik）做一次真正的 WebGL2 转场：卡片里先放白天的日月贝航拍，按下「入夜」后，一段带 DOM 折射、色散与颗粒的液体波纹从下往上扫过，把夜景推上来；再按一次反向回到白天。

该区块只注入全效版（`tools/build/daynight-section.html` + `make-max.mjs`），经典版与帆船版不含它；实现要点（`src/components/leibox-mounts.js` → `initDayNight`）：载入组件后把两层演示内容换成自己的照片与图注，隐藏类型/色板控件，把 CTA 改成白色胶囊「入夜 / 天亮」，并通过 `onRevealedChange` 同步按钮文案与左侧状态行。卡片尺寸、圆角与阴影通过注入 Shadow DOM 样式覆盖；无 WebGL2 或减少动态效果时组件自身回退为淡变。

### 5.4 过桥 · 第二处折射转场（2026-12-05 追加）

同一套 `distortion-waves` 在全效版「一小时生活圈」里做了第二张卡：珠海横琴 ↔ 香港维港，按钮「过桥 / 回珠海」，状态行同步。`initDayNight` 被抽成通用的 `mountWaveCard`，两处共用同一套样式、图注与状态逻辑，只换照片、文案与状态词。

### 5.5 海声与大湾区内容（2026-12-05 追加）

- 短片新增 `<audio>` 海声：CC0/PD 录音，40 秒循环；播放短片时自动起声，暂停/关闭同步暂停，音量按钮可单独静音；按钮状态与图标（volume-2 / volume-x）同步，浏览器拒绝自动播放时回退为静音。
- 「湾区速度」章节后新增大湾区连接板：40 min 香港、24 h 澳门、60 min 深圳、30 min 江门，注明横琴口岸 24 小时通关与澳门轻轨横琴线 2024 年接入；数据为公开资料约值。

### 5.6 整屏水波换页（2026-12-05 追加）

全效版页脚的版本链接不再直接跳转：点击后把同一套 `distortion-waves` 引擎挂到全屏 fixed 层（覆写 surface 尺寸为 100vw×100vh），先显示深色「正在离开」层，再由竖直水波推出目的地卡片（经典版 / 帆船版），`onFinish` 后跳转。Esc 取消时销毁组件、解锁滚动、留在原页；引擎不可用或 3.4s 未完成时直接走链接兜底。

### 5.7 相册与笔记（2026-12-05 追加）

- `#album`：8 张公开授权实拍，CSS columns 瀑布流（桌面 4 列 / 1024 三列 / 700 以下两列），点击进入灯箱；`src/album.js` 负责前后切换、键盘、焦点归还与滚动锁。
- `#notes`：4 张「小红书笔记」卡，内容来自公开笔记的转述，卡内保留原笔记链接；封面使用站内实拍，不转载笔记配图。

### 5.8 地图、手风琴、同构图与纪念品（2026-12-05 追加）

- `#album` 的机位地图改为真实比例：Natural Earth 10m 海岸线裁剪成 `assets/map/zhuhai-land.json`，用 Leaflet 1.9.4 渲染（本地托管、无瓦片请求），真实经纬度 + 公制比例尺；8 个机位分市区 cluster / 离岛，叠一条 6 站、约 35 km 的一日路线（可开关），点数字或列表项调用灯箱 `openAt(index)`。
- `image-accordion`（MIT, Lorenzo Cabra）四段海岸线，`images` 传入 4 张站内实拍；深色主题下透明场景、圆角 16。
- `image-compare`（MIT）原片 vs 海报，海报由同一张照片本地调色与排版生成，保证构图一致。
- 全效版新增 `#keepsakes`：3 张自制邮票（站内实拍 + 本地排版 + 邮戳）、5 个 CSS 3D 悬挂相框、3 张撕边便签；均未复制不可再分发组件的源码或插画。

## 6. 图片与文案

- 摄影：Wikimedia Commons，CC BY-SA / CC0，逐张署名见 `CREDITS.md`；裁切与调色仅用于版式。
- 视频：由上述实拍照片本地合成（Playwright 录制 WebM），不含第三方影像。
- 字体：Noto Sans SC 300/400、Inter 300–600，SIL OFL，自托管。
- 图标：Lucide（ISC），取实际 SVG 文件用 CSS mask 着色，未手写 UI 图标。
- 文案：中文短句，标题/按钮/标签行末不加标点；数据均标注来源或"约"。

## 7. 验证记录

`ref/tools/shoot.mjs` 在 1440×900 / 768×1024 / 375×812 三档实拍并读取真实 DOM：

- 控制台 0 错误、0 失败请求（`ref/verification.json`）。
- 三档 `scrollWidth === clientWidth`（1440/768/375），无横向滚动。
- 下拉打开为 760×352、radius 20px、`aria-expanded=true`；Esc 后关闭且 4 个面板 reset。
- 移动端菜单 opacity 1、body 锁定、手风琴 `data-state=open`、高度 190px。
- 行程生成器：初始 3 天、切到「两天 · 跳岛」后输出 2 天并更新标签。
- 首屏视频 readyState 4、自动播放且 currentTime 递进；hover 无位移（`transform: none`）。
- 截图：`shots/desktop-*.png`（14 屏）、`shots/tablet-*.png`、`shots/phone-*.png`，以及 `shots/desktop-menu.png`、`shots/component-*.png`。
- 追加 LeiBox 组件后仍为控制台 0 错误、0 失败请求，三档无横向滚动；axe 0 违规；卡组点击/触摸/键盘与粒子球状态切换均已实测。
- axe 扫描 0 项违规；标题标点检查通过；16 个站内锚点全部有目标。

## 8. 与参考的偏差与未完成项

- 首屏主体由人物视频改为城市夜景视频：主题要求，保留"暗色全屏运动影像 + 左文右景"关系。
- 独立视觉评审两轮：7.1 → 7.3 / 10，记录见 `ref/reviews/round-1.md`；两批修改后再无评审轮次（预算内）。
- 帆船目录版另测：1440 显示 / 375 隐藏、点击跳转、aria-current、无控制台错误；axe 0 违规。
- 原站 14 个视频中的产品演示改由 HTML/CSS 绘制的界面（船票、行程、终端）承担，没有可用授权视频素材。
- 原站 App Store 壁纸级图标墙改为彩色磁贴 + Lucide 图标。
- 原站常驻右下画中画改为**按需出现**（向导卡播放键 / 页脚入口），避免小屏遮挡卡片与页脚；这是可访问性与可用性优先的适配。
- 原站的一些子页（定价、企业、开发者文档等）不在本次范围；导航与页脚均指向本站真实锚点。
- 自动化的 A 模式 v36 证据台账（`ref/source-survey.json` 的 220 项覆盖裁定、逐区块双边布局对照）未完成到 `reference-check --stage paired` 可接受的程度，不作为已通过项；已完成的取证与实测见 `ref/recon/`、`ref/behavior-measurements.json`、`ref/components-observed.json`。

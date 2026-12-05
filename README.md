# 珠海城市展示 · 两个参考方向

同一个城市、两次设计练习，分别参考了两个完全不同的站点。两套东西**互相独立**，各自有入口、各自的文档，不要混在一起改。

| | 版本 A：城市尽头是海 | 版本 B：城市门户 |
|---|---|---|
| 参考站 | [Shopify](https://www.shopify.com/) | [Inspired by Iceland](https://www.inspiredbyiceland.com/) |
| 气质 | 暗色、电影感、大圆角、胶囊按钮 | 纸面、浅色大字、五列栅格、宋体 |
| 入口 | [`index.html`](index.html) · [帆船版](sail.html) · [全效版](max.html) | [`zhuhai-iceland/index.html`](zhuhai-iceland/index.html) · [城市页](zhuhai-iceland/visit.html) |
| 文档 | [README-shopify.md](README-shopify.md) · [DESIGN.md](DESIGN.md) | [zhuhai-iceland/README.md](zhuhai-iceland/README.md) · [DESIGN.md](zhuhai-iceland/DESIGN.md) |
| 素材清单 | [CREDITS.md](CREDITS.md) | [CREDITS.md](zhuhai-iceland/CREDITS.md) |
| GitHub Pages | <https://goodguy123456789.github.io/zhuhai-city/> | <https://goodguy123456789.github.io/zhuhai-city/zhuhai-iceland/> |

## 在线预览

**版本 A · 城市尽头是海（Shopify 方向）**

- 首页 <https://goodguy123456789.github.io/zhuhai-city/>
- 帆船版 <https://goodguy123456789.github.io/zhuhai-city/sail.html>
- 全效版 <https://goodguy123456789.github.io/zhuhai-city/max.html>

**版本 B · 城市门户（Inspired by Iceland 方向）**

- 首页 <https://goodguy123456789.github.io/zhuhai-city/zhuhai-iceland/>
- 城市页 <https://goodguy123456789.github.io/zhuhai-city/zhuhai-iceland/visit.html>

## 两版的差别，一句话

- **A** 学的是 Shopify 的「卖货叙事」：暗色运动影像、96px 细体标题、白胶囊 CTA、滚动进场、数字计数、卡片内嵌 UI。
- **B** 学的是 Inspired by Iceland 的「门户叙事」：五列等宽门户，悬停时整块场域色与文字色随栏目切换，媒体面板压在标题上并羽化遮字；纸面章节、宋体显示字、沙金强调色；城市页有三张可拖拽的真实地图。

两版共用同一批 CC 授权照片池，但**取图不同、裁切不同、文案各写各的**，没有任何一张图在两个版本里重复出现。

## 目录结构

```
.
├── index.html                # A：主版本（Shopify 方向）
├── sail.html / max.html      # A：帆船版 / 全效版
├── assets/  src/  tools/     # A 的资源与脚本
├── README-shopify.md         # A 的说明文档
├── DESIGN.md  CREDITS.md     # A 的设计说明与素材清单
└── zhuhai-iceland/           # B：城市门户（Inspired by Iceland 方向）
    ├── index.html            #   五列门户 + 明信片 + 照片堆 + 黄昏带
    ├── visit.html            #   城市页：五章 + 四季 + 海边的时间 + 三张地图
    ├── assets/  src/  tools/ #   资源与脚本（含本地化的 Leaflet / embla / LeiBox 组件）
    └── README.md  DESIGN.md  CREDITS.md
```

## 本地预览

两个版本都是纯静态，没有构建步骤。

```bash
# A（仓库根目录）
cd .
python -m http.server 4177        # 或任意静态服务器

# B
cd zhuhai-iceland
node tools/serve.mjs             # → http://127.0.0.1:4177/
```

> 直接双击 `index.html` 用 `file://` 打开时，B 的 ES module 会被浏览器拦截，需要起一个本地服务器。

## 素材与许可

两版的照片都来自 Wikimedia Commons，许可为 CC0 / CC BY 2.0–4.0 / CC BY-SA 2.0–4.0，逐张作者与原始链接见各自的 `CREDITS.md`。

第三方代码：

- A：shadcn/ui 适配件、embla-carousel、LeiBox 组件（详见 [CREDITS.md](CREDITS.md)）
- B：Leaflet 1.9.4（BSD-2）、OpenStreetMap 瓦片（ODbL，图内署名）、embla-carousel、shadcn/ui 适配件、React Bits ScrollVelocity、三个 LeiBox 组件（详见 [zhuhai-iceland/CREDITS.md](zhuhai-iceland/CREDITS.md)）

B 里的「吃、喝、骑」推荐来自小红书公开检索结果：只引用标题与链接、不复制正文与图片，推荐指数是编辑评分，不是平台数据。

## 已知限制

- 两版的视频都是**由照片合成**的循环，不是实拍影像。
- B 的地图点位是公开资料里的大致位置，不用于导航；瓦片需要联网。
- A 的 `max.html` 是全效实验版（动效全开），在低端设备上可能掉帧。

## 改哪一版，看这里

- 只改 A：动根目录的 `index.html` / `assets/` / `src/`，`zhuhai-iceland/` 不用碰。
- 只改 B：进 `zhuhai-iceland/`，根目录的文件不用碰。
- 两版不共享 CSS 与 JS，改一边不会影响另一边。

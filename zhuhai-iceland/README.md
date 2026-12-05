# 珠海 · 城市门户（Inspired by Iceland 研究）

> 以 [Inspired by Iceland](https://www.inspiredbyiceland.com/) 的视觉语言重做的珠海城市展示站：五列门户、巨幅浅色标题、纸面章节、轨道卡片、巨型页脚字标——主题、图片、文案与交互全部按珠海重新组织。
>
> 这个目录是仓库里的**第二套版本**，与仓库根目录那套（另一种参考方向）互相独立，可以并排对比。

![门户](docs/screenshots/home-1440.png)

## 看这两个页面

| 页面 | 地址 | 内容 |
|---|---|---|
| 首页 | `zhuhai-iceland/index.html` | 五列门户 → 风味卡 → 看看珠海的（轨道＋词语轮播）→ 把珠海寄给你（明信片）→ 146 座岛 → 口袋里的照片 → 黄昏带 → 页脚 |
| 城市页 | `zhuhai-iceland/visit.html` | 媒体上升首屏 → 五个入口 → 五章 → 四季 → 海边的时间 → 吃、喝、骑（三张真实地图＋原帖）→ 故事轨道 → CTA → 页脚 |

线上地址（GitHub Pages）：
`https://goodguy123456789.github.io/zhuhai-city/zhuhai-iceland/` 与 `…/zhuhai-iceland/visit.html`

## 本地跑

```
cd zhuhai-iceland
node tools/serve.mjs      # → http://127.0.0.1:4177/
```

纯静态，无构建步骤；`assets/js/vendor/` 里的 embla、Leaflet、LeiBox 组件都已本地化，断网也能跑（只有地图瓦片需要联网）。

## 用了什么

| 组件 | 来源 | 用在哪 |
|---|---|---|
| 帆船滚动目录 | LeiBox | 城市页左下角航线读数，随滚动航行 |
| 齿孔邮票卡片 | LeiBox | 首页「把珠海寄给你」三张明信片 |
| 拖甩照片卡片 | LeiBox | 首页「口袋里的照片」，四张可甩的实拍 |
| Leaflet + OpenStreetMap | 开源 / © OSM contributors | 城市页「吃、喝、骑」三张真实比例地图 |
| embla-carousel | MIT | 两页故事轨道 |
| Tabs / Tooltip / Accordion | shadcn/ui 适配（vanilla） | 四季切换、轨道箭头、移动端门户 |
| ScrollVelocity | React Bits | 词语轮播（竖轴化） |

## 内容来源

- **照片**：全部来自 Wikimedia Commons 的 CC0 / CC BY / CC BY-SA 授权图，逐张作者与许可见 [CREDITS.md](CREDITS.md)。
- **小红书原帖**：三张地图的 18 个点位来自小红书公开检索结果，每个点位带推荐理由、推荐指数与原帖链接；**不复制正文、不搬运图片**，推荐指数是编辑评分而非平台数据。
- **地图**：Leaflet + OSM 栅格瓦片，点位为大致位置，不用于导航。

## 设计说明

实测参考站的栅格、字号、间距、悬停机制，记录在 [DESIGN.md](DESIGN.md)（含与参考站的已知差异、两轮字体/配色调整、门扉换色与「幕布」遮挡的实现细节）。

## 与其他版本的区别

仓库根目录那套是另一条参考方向（见根目录 README）；这一套从 Inspired by Iceland 出发，特征是：

- 五列等宽门户 + 悬停时**整块场域色与文字色随栏目切换**，媒体面板压在标题之上并羽化遮字
- 显示字用**宋体**（Noto Serif SC），正文无衬线，微标签等宽
- 配色是深海靛 + 暖纸 + 沙金，不是纯中性灰
- 城市页有三张**可拖拽的真实地图**和真实小红书推荐，而不是示意图

# 星际航行 · The Model Atlas

[在线体验](https://mooseez.github.io/the-model-atlas/) · [模型内容](./content.js) · [彗星对照](./pairs.js) · [MIT](./LICENSE)

一张可以飞进去的 AIGC 模型地图。选择一颗恒星，沿着行星阅读模型的长处、局限和创作用法，或者跟随彗星，看看两款模型如何完成同一个任务。

An interactive WebGL atlas of generative AI models. Explore a star system, read the notes on each planet, and follow a comet to compare models on a creative task. The interface and research notes are in Chinese.

[![银河总览，恒星对应视频、图像、创作 Agent 和音频模型](./docs/galaxy.jpg)](https://mooseez.github.io/the-model-atlas/)

## 试飞一次

[直接打开 Kling 4.0 彗星对照](https://mooseez.github.io/the-model-atlas/?compare=kling-4)，或从银河出发。

1. 按 `/` 打开恒星目录，搜索 **Kling**，飞入 Kling 4.0 恒星系。
2. 点击彗星，比较 Kling 4.0 和 HappyWan 处理硬切与动作卡点的表现。
3. 点击远处的 **HappyWan**、星球下方的名字或对照文字里的 **HappyWan ↗**。镜头会跟着这颗恒星移动，进入 HappyWan 与 Seedance 2.5 的生成预算对照。
4. 向外滚动或按 `Esc`，回到 HappyWan 恒星系。点一颗行星继续阅读，或点击「银河」返回总览。

支持鼠标拖动、滚轮缩放和双指缩放。右下角可关闭动态效果。设备无法使用 WebGL 时，可以通过恒星目录浏览文字内容。

<details>
<summary>查看 HappyWan 的彗星对照画面</summary>

![HappyWan 与 Seedance 2.5 的参考视频计费对照](./docs/happywan.jpg)

</details>

## 本地运行

下载或克隆本仓库，直接在支持 WebGL 的浏览器中打开 `index.html`。页面只使用 HTML、CSS、JavaScript 和 GLSL，无需安装依赖、配置 API Key 或启动后端。

```sh
git clone https://github.com/MooseeZ/the-model-atlas.git
cd the-model-atlas
```

如需检查数据或导出可离线打开的单文件，使用 Node.js 18 或更新版本。

```sh
node --test test/atlas.test.cjs
node build.cjs
```

构建脚本默认将 `星际航行.html` 写入仓库的上一级目录。也可以用 `node build.cjs dist/atlas.html` 指定输出路径。GitHub Pages 直接读取 `main` 分支根目录下的 `index.html`。

## 内容与实现

首版收录 16 颗模型恒星、48 颗主题行星和 15 组任务对照。恒星亮度表达选题侧重。模型、价格和评测记录为 2026 年 12 月 13 日的调研快照，包含公开样本、第三方评测、文档信息及示例估算。不同页面的版本、样本和计价口径可能不同，请通过页面中的来源链接核对原始材料。

| 文件 | 用途 |
| --- | --- |
| [content.js](./content.js) | 模型、主题行星和引用来源 |
| [pairs.js](./pairs.js) | 每颗彗星的目标模型、对照任务、两侧结论和来源 |
| [flight.js](./flight.js) | 相机运动、轨道、粒子尾迹、星体选择与跨恒星系导航 |
| [space.js](./space.js) | WebGL 渲染、透视投影、深度遮挡和星群分布 |
| [visuals.js](./visuals.js) | 恒星表面、行星材质与星云的着色器 |
| [index.html](./index.html) · [flight.css](./flight.css) | 页面结构、样式与移动端布局 |

新增模型时，先在 `content.js` 中分配唯一的 `id`，为每颗行星附上公开来源。再在 `pairs.js` 中用同一个 `id` 定义对照。若目标模型也有独立的对照页，点击远星即可接续飞行。

## 许可

项目代码和随附文档采用 [MIT License](./LICENSE)。引用的第三方资料、商标与模型名称归各自权利人所有。

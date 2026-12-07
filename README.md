# Prompt Studio

面向 Midjourney 的提示词工作台。输入一句描述，按场景、风格与目标选预设，再比较忠实表达、专业增强和创意探索。成品提示词可一键复制为英文。每张卡可单独优化，并可展开中文译文与实际使用的 Midjourney 参数解读。浏览器保存草稿、收藏和最近的创作。

## 本地启动

需要 Node.js 20 或更新版本。

```sh
npm ci
npm run dev
```

打开终端显示的本机地址。点击「试试示例」可用雨夜人像快速体验，也可直接从右侧灵感卡开始。预览模式在浏览器内按场景规则和有限词表生成，对无法完整转成英文的描述提示改用智谱扩写。结果底部的「复制 AI 扩写指令」可用于任意对话 AI。

## 配置可选的 AI 扩写

打开右上角「AI 设置」，填写智谱开放平台的 API Key，选择模型，然后点「应用设置」。可以先点「测试连接」，用一条简短的翻译请求检查密钥和模型是否可用。

- 「自动切换」优先使用 GLM-4.7-Flash。模型繁忙、超时或暂不可用时，依次尝试 GLM-4-Flash-250414 和 GLM-Z1-Flash。指定模型后，生成、优化和补译均使用该模型。自定义 ID 需支持智谱标准 API 的对话补全。
- 手动输入的密钥只在当前页面保留，刷新后清除。如需为本机提供默认密钥，可将 `.env.example` 复制为 `.env.local`，填入 `ZHIPU_API_KEY` 并重启 Vite。此时可以留空 API Key，只选择模型。可在「进阶设置」切换本地规则预览。
- AI 请求经本机 Vite 服务转发到智谱，结果卡显示实际使用的扩写模型。Midjourney 生图版本与提示词参数仍在「进阶设置」单独管理。

开发服务器和 `npm run preview` 支持本机 AI 服务。静态托管 `dist/` 可用本地规则预览和复制扩写指令。 [智谱对话补全](https://docs.bigmodel.cn/api-reference/模型-api/对话补全) · [智谱思考模式](https://docs.bigmodel.cn/cn/guide/capabilities/thinking-mode)

## 参数设置与问答

进阶设置提供官方 Parameter List 中的全部参数入口，并额外提供 Omni 权重和实验性表现。常见别名（例如 `--aspect`、`--profile`、`--repeat`）也可直接写在描述末尾。

- 选择图像或视频，然后选 Midjourney 网页或 Discord。视频参数单独处理。网页在 Animate 添加首帧，Discord 使用公开首帧 URL 且成品包含 `--video`。
- 图像参数会按 V8.2、V8.1、V7、V6 系列或 Niji 模型校验。设置中会注明版本限制，生成时检查参考图依赖、互斥参数、选项范围以及用户手写参数。
- 「参数助手」会检索随项目提供的官方资料摘要，并用与扩写相同的智谱模型解释参数、比较用值和显示原文或官方教程链接。未配置智谱时可使用内置速查。摘要是随项目维护的资料快照，不自动同步官网。

[官方参数清单](https://docs.midjourney.com/hc/en-us/articles/32859204029709-Parameter-List) · [版本兼容表](https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version) · [视频参数](https://docs.midjourney.com/hc/en-us/articles/37460773864589-Video)

## 检查

```sh
npm run lint
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.node.json
npm run build
```

`public/inspiration/` 中的三张灵感图用内置 ImageGen 生成，并压缩为 WebP。它们示范创作方向。三张图的主题分别是低悬巨月与雨夜城市、玻璃图书馆与薄雾树林，以及黄昏云层上悬浮岩岛的小咖啡馆。

# Prompt Studio

面向 Midjourney 的中文提示词工作台。输入一句创意，选择画面用途和风格，得到三种可直接复制到 Midjourney 的英文提示词。可以比较创作方向、单独优化某条结果，也可以用中文译文和参数解读判断画面效果。

![Prompt Studio 夜间工作台，左侧填写创作描述与预设，右侧浏览灵感示例](docs/screenshots/workspace.webp)

## 快速开始

需要 Node.js 20 或更新版本。

```sh
npm ci
npm run dev
```

打开终端显示的本机地址，点击「试试示例」或选一张灵感卡，也可以直接输入自己的描述。例如：

> 一只天蓝色陶瓷杯放在橡木桌左侧，左侧窗光勾勒杯把，画面右侧留出商品标题的位置。

1. 在「创作预设」中选择「商业产品图」「极简主义」和「自然柔和光影」。
2. 打开「进阶设置」，选择 `4:5` 画幅，按需要设定风格化程度和 Raw 模式。
3. 点击「生成提示词」，比较三种方向。在喜欢的结果卡上点击「复制提示词」，粘贴到 Midjourney 的 Imagine 输入栏。

初次体验可以使用本地规则预览。复杂中文描述可在「AI 设置」配置智谱后扩写。以下截图为实际工作台界面，提示词、译文和问答使用演示数据。

## 功能与界面

### 创作预设、灵感与主题

「场景」决定画面用途，例如商业产品图、人像摄影、建筑空间和海报。「风格」帮助指定视觉语言，例如复古胶片、极简主义或水彩。「目标」可强调主体、光影、情绪或画面细节。初次使用可以从右侧灵感卡开始，再编辑填入的描述和预设。右上角可切换日间和夜间主题，浏览器会记住主题偏好。

<details>
<summary>查看日间模式截图</summary>

![日间工作台，显示与夜间模式相同的创作描述、预设和灵感卡](docs/screenshots/workspace-light.webp)

</details>

### 三种创作方向、一键复制与单卡优化

| 结果方向 | 适合用来做什么 |
| --- | --- |
| 忠实表达 | 把原始要求写成清楚的英文，保留主体、位置、数量和版面约束。 |
| 专业增强 | 用布光、构图或材质细节提高画面完成度。 |
| 创意探索 | 在保留创作意图的前提下，比较不同机位、视觉关系或光影表现。 |

![同一次创作显示忠实表达、专业增强和创意探索三张结果卡](docs/screenshots/prompt-results.webp)

点击「中文翻译」可展开完整译文和实际使用的 Midjourney 参数说明。点击「优化」可对单张卡应用「更自然」「更有电影感」「简化画面」或「缩短提示词」等修改。复制按钮会带上英文正文及已校验的参数。

![结果卡展开中文译文、参数解读以及更自然等单卡优化选项](docs/screenshots/translation-and-refinement.webp)

### 进阶设置与参数校验

「进阶设置」提供官方 Parameter List 中的全部参数入口，并额外提供 Omni 权重和实验性表现。可以逐项填写，也可以把 `--aspect`、`--profile`、`--repeat` 等常见别名写在描述末尾。

- 图像支持 V8.2、V8.1、V7、V6 系列与 Niji，设置会标注当前版本可用的画幅、质量、参考图和生成选项。工作台会检查取值范围、互斥选项和参考图依赖。
- 做图转视频时，先切换成品类型，再设置运动幅度、循环、尾帧与视频批量大小。网页版在 Animate 区域添加首帧，Discord 需要公开首帧 URL，成品会带上 `--video`。

![进阶设置中可选择成品类型和 Midjourney 模型，设置比例、Raw、风格化和排除元素](docs/screenshots/advanced-parameters.webp)

[Midjourney 参数清单](https://docs.midjourney.com/hc/en-us/articles/32859204029709-Parameter-List) · [版本兼容表](https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version) · [视频参数](https://docs.midjourney.com/hc/en-us/articles/37460773864589-Video)

### 参数助手

从右上角或「进阶设置」打开「参数助手」，可以问「`--s 50` 和 `--s 500` 的效果有什么区别」，也可以继续追问。助手检索随项目维护的 Midjourney 官方资料摘要，用与扩写相同的智谱模型给出中文解释、可复制的英文对比提示词和官方来源。未配置智谱时，也可使用内置资料速查。

![参数助手用相同的天蓝色陶瓷杯描述对比风格化 50 和 500，并提供复制按钮和官方来源](docs/screenshots/parameter-assistant.webp)

### 收藏与历史记录

点击结果卡右上角的书签，把提示词存入「我的收藏」，以后可以再次复制或展开译文。「历史记录」的「恢复创作」可以找回当时的原始描述、参数和生成结果。草稿、收藏和历史记录保存在当前浏览器。

![我的收藏中显示两条已保存的提示词，并有历史记录入口](docs/screenshots/favorites.webp)

## 配置可选的 AI 扩写

打开右上角「AI 设置」，填写智谱开放平台的 API Key，选择模型，然后点「应用设置」。可以先点「测试连接」，用一条简短的翻译请求检查密钥和模型是否可用。

![AI 设置弹窗中的 API Key 输入框保持为空，下方可选扩写模型、测试连接并应用设置](docs/screenshots/ai-settings.webp)

- 「自动切换」优先使用 GLM-4.7-Flash。模型繁忙、超时或暂不可用时，依次尝试 GLM-4-Flash-250414 和 GLM-Z1-Flash。也可选择单个模型或输入支持智谱标准对话补全的自定义模型 ID。
- 生成、单卡优化、中文补译和参数问答共用这组智谱设置，结果卡会显示实际使用的扩写模型。负责生图的 Midjourney 版本在「进阶设置」中单独选择。
- 手动输入的密钥只在当前页面保留，刷新后清除。也可将 `.env.example` 复制为 `.env.local`，在本机填入 `ZHIPU_API_KEY` 后重启 Vite。此时可在界面留空 API Key，只选模型。

开发服务器和 `npm run preview` 通过本机 Vite 服务调用智谱。静态托管 `dist/` 时可使用本地规则预览，也可以点击「复制 AI 扩写指令」将创作要求交给其他对话 AI。

[智谱对话补全](https://docs.bigmodel.cn/api-reference/模型-api/对话补全) · [智谱思考模式](https://docs.bigmodel.cn/cn/guide/capabilities/thinking-mode)

## 检查

```sh
npm run lint
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.node.json
npm run build
```

`public/inspiration/` 中的三张灵感图由 ImageGen 生成，分别展示巨月雨夜城市、薄雾树林中的玻璃图书馆和悬浮岩岛咖啡馆。

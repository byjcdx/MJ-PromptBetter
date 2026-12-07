export const parameterGroups = [
  ['composition', '画幅、风格与质量'],
  ['references', '参考图与个性化'],
  ['jobs', '生成速度与可见性'],
  ['video', '视频运动与帧'],
] as const;

type Group = typeof parameterGroups[number][0];
type ParameterDefinition = {
  group: Group;
  label: string;
  help: string;
  source: string;
  keywords?: string;
  min?: number;
  max?: number;
  step?: number;
  choices?: readonly string[];
  toggle?: boolean;
  placeholder?: string;
  wide?: boolean;
};

export const parameterDefinitions = {
  v: { group: 'composition', label: 'Midjourney 版本', help: 'V8.2 是当前默认；V7 支持 Omni Reference，V8.1 / V8.2 使用 Edit Model，并支持 HD。', source: 'version', keywords: '模型 版本 v8 v7 v6' },
  niji: { group: 'composition', label: 'Niji 动漫模型', help: '偏动画和东亚插画，可选 Niji 7 或 Niji 6。和 --v 二选一。', source: 'version', keywords: '动画 二次元 anime' },
  ar: { group: 'composition', label: '画面比例', help: '用正整数比决定构图。2:3 适合竖版，16:9 适合宽幅。V8 HD 最长边与最短边之比不超过 4:1。', source: 'ratio', keywords: '画幅 长宽比 竖图 横图 海报' },
  raw: { group: 'composition', label: 'Raw 模式', help: '减少默认风格修饰。拍商品或约束光线、材质时，可比较开关前后的指令遵循程度。视频也支持。', source: 'raw', toggle: true },
  s: { group: 'composition', label: '风格化程度', min: 0, max: 1000, help: '默认 100。低值偏重文字描述，高值给 Midjourney 美学更多发挥空间。', source: 'stylize', keywords: 'stylize 风格化 艺术化' },
  c: { group: 'composition', label: '结果多样性', min: 0, max: 100, help: '默认 0。高值让同一批构图和结果差异更大，也可能降低贴合度。', source: 'chaos', keywords: 'chaos variety 混乱 创意 多样' },
  w: { group: 'composition', label: '非常规程度', min: 0, max: 3000, help: '默认 0。高值探索更出人意料的设计，适合实验；具体效果随模型而异。', source: 'weird', keywords: 'weird 古怪 奇怪 怪异 超现实' },
  q: { group: 'composition', label: '生成质量', help: '控制初次生成的计算量和速度，V7 支持 1、2、4；V6 系列支持 0.5、1、2。V8 不支持。', source: 'quality', keywords: 'quality 画质 算力 细节', choices: ['1', '2', '4'] },
  seed: { group: 'composition', label: '随机种子', min: 0, max: 4294967295, help: '固定起点以对比参数。保持同一模型、描述和其余参数；种子不保证跨模型复现。', source: 'seed', keywords: '随机 固定 复现 对比' },
  no: { group: 'composition', label: '排除元素', placeholder: 'watermark, text', wide: true, help: '用逗号分开要排除的英文元素。Midjourney 可能独立解释每个词，优先在正文正向描述想保留的对象。', source: 'no', keywords: '负面 反向 去除 水印' },
  tile: { group: 'composition', label: '无缝平铺', help: '让边缘衔接，便于重复铺贴纹样。与 V8 Edit Model 不兼容。', source: 'tile', keywords: '纹样 重复 图案 壁纸', toggle: true },
  sd: { group: 'composition', label: '标准清晰度', help: 'V8.1 / V8.2 的常规图像为 1024 像素级，适合先看构图和方向。', source: 'version' },
  hd: { group: 'composition', label: '高清模式', help: 'V8.1 / V8.2 生图可直接生成 2048 像素级的高清图像，消耗更多 GPU 时间，最长宽比为 4:1。', source: 'version', keywords: '清晰度 分辨率 2k' },
  draft: { group: 'composition', label: '草稿模式', help: 'V7 生成 4 张、成本约为常规的一半；V8.1 / V8.2 网页版可快速试 24 张低分辨率图。', source: 'draft', keywords: '草图 低成本', toggle: true },
  exp: { group: 'composition', label: '实验性表现', min: 0, max: 100, help: '实验参数。较高值可能带来更明显的质感或对比，也可能削弱跟随提示词的程度。', source: 'version' },
  sref: { group: 'references', label: '风格参考', placeholder: '风格码、random 或参考图 URL', wide: true, help: '给新画面引入参考的配色、媒介和质感。可在 Style Explorer 预览实际风格码。', source: 'style', keywords: 'style reference 风格码 风格参考 样式' },
  sw: { group: 'references', label: '风格参考强度', min: 0, max: 1000, help: '默认 100。与 --sref 一起使用。提高权重通常更贴近参考风格，Moodboard 不支持此权重。', source: 'style', keywords: 'style weight 风格权重' },
  sv: { group: 'references', label: '风格参考算法', choices: ['1', '2', '3', '4', '5', '6'], help: '选择如何解释风格参考。V7 默认 6，风格码在 V7 支持 4、6；V6 系列是 1–4。', source: 'style', keywords: 'style version 算法 旧码' },
  iw: { group: 'references', label: '图片参考强度', min: 0, max: 3, step: 0.1, help: '默认 1。较高值增强普通图像参考对布局、内容和色彩的影响。Niji 7 上限为 2。', source: 'image', keywords: 'image weight 图片权重 图生图' },
  oref: { group: 'references', label: 'Omni 主体参考', placeholder: '一张公开图片 URL', wide: true, help: 'V7 用一张图片引导人物或物件的外观。V8 使用 Edit Model。', source: 'omni', keywords: '主体 人物一致性 角色 道具' },
  ow: { group: 'references', label: 'Omni 主体参考强度', min: 1, max: 1000, help: '与 --oref 一起使用，默认 100。数值越高通常保留更多参考细节；过高可能不稳定。', source: 'omni', keywords: '主体权重 一致性' },
  edit: { group: 'references', label: 'Edit Model 参考', placeholder: '最多 4 张公开图片 URL，以空格分隔', wide: true, help: 'V8.1 / V8.2 可编辑或组合至多 4 张参考图；网页版也可在 Attach to prompt 中添加。', source: 'edit', keywords: '编辑 合图 修改 多图' },
  p: { group: 'references', label: '个性化或 Moodboard', placeholder: '选填 Profile ID 或代码', wide: true, help: '直接使用 --p 会应用账号的默认配置；也可填自己的兼容代码。V8 专用配置不能用于 V7。', source: 'personalize', keywords: 'profile personalization moodboard 个性化 情绪板' },
  r: { group: 'jobs', label: '重复生成', min: 2, max: 40, help: '同一提示词运行多次。Basic 上限 4，Standard 上限 10，Pro / Mega 上限 40；Fast / Turbo 可用。', source: 'repeat', keywords: 'repeat 次数 批次 多组' },
  fast: { group: 'jobs', label: 'Fast 快速', help: '消耗套餐的 Fast GPU 时间，通常更快开始。', source: 'speed' },
  relax: { group: 'jobs', label: 'Relax 放松', help: '使用排队模式，受套餐限制；不能与 --repeat 同用。', source: 'speed' },
  turbo: { group: 'jobs', label: 'Turbo 加速', help: '支持的版本中更快、消耗更多 Fast 时间；V8.1 / V8.2 不支持。', source: 'speed' },
  stealth: { group: 'jobs', label: 'Stealth 隐身', help: 'Pro / Mega 可控制网站上的可见性。公开 Discord 频道里的其他人仍能看到消息。', source: 'visibility', keywords: '隐私 私密 公开 隐身' },
  public: { group: 'jobs', label: 'Public 公开', help: '让创作在 Midjourney 网站上公开可见，可用来退出隐身。', source: 'visibility', keywords: '公开 隐私 可见' },
  motion: { group: 'video', label: '视频运动幅度', choices: ['low', 'high'], help: 'Low 适合细微动作和稳定镜头，High 适合动态主体或较大的运镜。', source: 'video', keywords: '动作 运镜 幅度 镜头' },
  loop: { group: 'video', label: '循环视频', help: '使用首帧作为尾帧，适合做循环；与指定独立尾帧二选一。', source: 'video', keywords: '循环 首尾 循环播放', toggle: true },
  end: { group: 'video', label: '指定尾帧', placeholder: '尾帧公开图片 URL', wide: true, help: '指定视频结束时的图像。要回到首帧时使用 --loop。', source: 'video', keywords: '尾帧 最后一帧 结束帧' },
  bs: { group: 'video', label: '视频批量大小', choices: ['1', '2', '4'], help: '控制一次生成的视频数量，默认 4。只需试方向时可用 1 以节省 GPU。', source: 'video', keywords: 'batch 数量 视频张数' },
  video: { group: 'video', label: 'Discord 视频', help: '链接写在提示词开头，末尾加 --video；网页版把首帧放进 Animate，使用视频参数。', source: 'video', keywords: 'discord 动画 animate 图转视频 首帧' },
} as const satisfies Record<string, ParameterDefinition>;

export type ParameterKey = keyof typeof parameterDefinitions;
export const parameterKeys = Object.keys(parameterDefinitions) as ParameterKey[];
export const aliases: Readonly<Record<string, ParameterKey>> = {
  version: 'v', aspect: 'ar', stylize: 's', chaos: 'c', quality: 'q', weird: 'w',
  profile: 'p', repeat: 'r',
};

export const speedKeys = ['fast', 'relax', 'turbo'] as const;
export const visibilityKeys = ['stealth', 'public'] as const;
export const resolutionKeys = ['sd', 'hd'] as const;
export const videoKeys = ['raw', 'motion', 'loop', 'end', 'bs', 'video'] as const;
export const definitionFor = (key: ParameterKey): ParameterDefinition => parameterDefinitions[key];
export const isParameterKey = (key: string): key is ParameterKey => Object.prototype.hasOwnProperty.call(parameterDefinitions, key);

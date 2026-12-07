import { aliases, definitionFor, parameterKeys } from './parameterCatalog';
import type { ParameterKey } from './parameterCatalog';

const official = (title: string, id: string) => ({ title, url: `https://docs.midjourney.com/hc/en-us/articles/${id}` });

export const handbookSources = {
  list: official('官方参数清单', '32859204029709-Parameter-List'),
  start: official('入门指南', '33329261836941-Getting-Started-Guide'),
  basics: official('提示词基础', '32023408776205-Prompt-Basics'),
  version: official('模型版本与兼容性', '32199405667853-Version'),
  ratio: official('画面比例', '31894244298125-Aspect-Ratio'),
  raw: official('Raw 模式', '32634113811853-Raw'),
  stylize: official('风格化示例', '32196176868109-Stylize'),
  chaos: official('Chaos 对比示例', '32099348346765-Chaos-Variety'),
  weird: official('Weird 对比示例', '32390120435085-Weird'),
  quality: official('图像生成质量', '32176522101773-Quality'),
  seed: official('随机种子', '32604356340877-Seeds'),
  no: official('排除元素', '32173351982093-No'),
  tile: official('无缝平铺', '32197978340109-Tile'),
  draft: official('草稿模式与官方教程', '35577175650957-Draft-Conversational-Modes'),
  style: official('风格参考与官方教程', '32180011136653-Style-Reference'),
  image: official('图像参考与图像权重', '32040250122381-Image-Prompts'),
  omni: official('Omni 参考与权重示例', '36285124473997-Omni-Reference'),
  edit: official('Edit Model 与官方教程', '48495453462797-Edit-Model'),
  personalize: official('个性化与官方教程', '32433330574221-Personalization'),
  repeat: official('重复生成与套餐限制', '32757107922061-Repeat'),
  speed: official('GPU 速度模式', '32016412137741-GPU-Speed-Fast-Relax-Turbo'),
  visibility: official('Stealth 与作品可见性', '32019750070669-Stealth-Mode'),
  video: official('视频参数与官方教程', '37460773864589-Video'),
} as const;

export type HandbookSource = keyof typeof handbookSources;
export type Comparison = { label: string; prompt: string; effect: string; template?: boolean };
export type HandbookAnswer = { answer: string; examples: Comparison[]; sources: HandbookSource[]; model?: string; notice?: string };
export type HandbookContext = { version: string; platform: 'web' | 'discord'; mode: 'image' | 'video' };

export const suggestedQuestions = [
  '同一提示词，--s 50 和 --s 500 的效果有什么区别？',
  '--c 和 --w 都会让结果更意外，区别在哪里？',
  'V7 的 --oref 和 V8.2 的 --edit 应该怎么选？',
  '视频 --motion low 和 high 有什么差别？',
];

const extraNotes: Partial<Record<HandbookSource, string>> = {
  list: '参数通常在描述末尾，以空格加两个连字符开始。普通参考图 URL 放在最前面。每次对比保持正文及其他参数不变。',
  basics: '抓住主体、数量、媒介、环境、光线、颜色与构图。细节只补需要控制的内容。先说想看见什么。',
  version: '官方默认 V8.2。V8.1 / V8.2 支持 Edit Model 和 2048px 级 HD，普通最长宽比 14:1，HD 4:1。V8 无质量档位和 Turbo。V7 才支持 Omni Reference。Niji 是独立模型系列，使用 --niji 6 或 --niji 7，不与 --v 合用。',
  seed: '范围 0 至 4294967295。种子用于参数实验，不能替代风格参考、主体参考或保存生成结果。不要把相同种子视为跨版本或跨会话保证。',
  style: '风格参考取整体审美，不负责复刻主体。V7 图像参考的 --sv 可用 1–6，默认 6；风格码和 random 仅与 4、6 兼容。V6 有四档，默认 4。官方 Style Reference 正文未列 V8 的 --sv 档位，勿套用旧范围。--sw 和 --sv 不适用于 Moodboard。',
  video: '网页版把图片放入 Animate；Discord 自有图片必须前置图片 URL 并以 --video 结尾。视频接受 --raw、--motion low/high、--loop、--end URL、--bs 1/2/4。视频分辨率由网页设置管理，普通图像参数不应混入。Loop 使用首帧作为尾帧。',
  draft: '官方 Draft 专页明确列出 V8.1 / V8.2 网页草稿，同一请求产出 24 张 512px 级预览。V7 每次 4 张，成本约标准的一半。V8 网页草稿不适用于 Discord。',
  speed: 'Fast 计入 Fast GPU 时间。Relax 在支持的套餐排队。V8.1 / V8.2 不支持 Turbo。Repeat 要求 Fast 或可用版本的 Turbo。',
  repeat: '每次重复是一个独立任务而非一批内的效果变化。Basic 2–4，Standard 2–10，Pro / Mega 2–40。Fast / Turbo 可用，Relax 不支持。',
};

type Recipe = { values: [string, string]; effects: [string, string]; body?: string; prefix?: string; fixed?: string; template?: boolean; version?: string };
const recipes: Partial<Record<ParameterKey, Recipe>> = {
  ar: { values: ['--ar 2:3', '--ar 16:9'], effects: ['突出上下空间，可做竖版海报。', '留出两侧空间，更适合横向环境。'] },
  s: { values: ['--s 50', '--s 500'], effects: ['更强调正文的用光与材质。', '更容易带入模型自身的配色与审美。'] },
  c: { values: ['--c 0', '--c 50'], effects: ['同批图片的变化相对集中。', '同批画面的构图和细节更可能分散。'] },
  w: { values: ['--w 0', '--w 750'], effects: ['以常规造型和画面关系为起点。', '更可能出现超现实的形状或组合。'] },
  raw: { values: ['', '--raw'], effects: ['模型会应用默认的风格化处理。', '更多依照提示词给出的布光、材质与构图。'] },
  q: { values: ['--q 1', '--q 4'], effects: ['以默认计算量制作首批图。', '约用四倍 GPU 时间处理首批图，细节和纹理可能不同。'], version: '7' },
  seed: { values: ['--seed 42', '--seed 1024'], effects: ['固定一个实验起点。', '改成另一个随机起点；数字大小不代表质量。'] },
  no: { values: ['', '--no people, cars'], effects: ['画面可能出现行人和车辆。', '减少行人和汽车出现的概率。'], body: 'An old bookstore on a quiet rain-soaked street' },
  tile: { values: ['', '--tile'], effects: ['按独立插画构图。', '让画面边缘可衔接，适合平铺。'], body: 'Hand-painted blue leaves on pale paper, textile pattern' },
  hd: { values: ['--sd', '--hd'], effects: ['1024 像素级，适合选构图。', '2048 像素级，适合查看小纹理；需要更多 GPU 时间。'], version: '8.2' },
  draft: { values: ['', '--draft'], effects: ['常规生成，适合确认画面后的出图。', '网页先生成一批低分辨率图，便于筛选方向。'], version: '8.2' },
  exp: { values: ['--exp 0', '--exp 40'], effects: ['关闭实验性增强。', '可能增强画面质感与对比，观察是否影响指令遵循。'], version: '7' },
  sref: { values: ['', '--sref 1254990362'], effects: ['由正文和模型默认美学引导。', '引入指定风格码的视觉倾向。'] },
  sw: { values: ['--sw 50', '--sw 400'], effects: ['较轻地借用该风格码的特点。', '参考配色或质感通常更明显。'], fixed: '--sref 1254990362' },
  sv: { values: ['--sv 4', '--sv 6'], effects: ['用早期 V7 风格参考算法解释同一码。', '用 V7 默认算法解释同一码，结果可能变化。'], fixed: '--sref 1254990362', version: '7' },
  iw: { values: ['--iw 0.5', '--iw 2'], effects: ['图片提供较弱的构图和内容引导。', '普通参考图更可能影响构图和颜色。'], prefix: 'https://example.com/reference.jpg', template: true },
  ow: { values: ['--ow 50', '--ow 250'], effects: ['主体参考较轻，适合发挥造型。', '通常更重视参考中的主体特征。'], fixed: '--oref https://example.com/reference.jpg', template: true, version: '7' },
  oref: { values: ['', '--oref https://example.com/reference.jpg'], effects: ['主要让正文决定主体外观。', '引入 V7 Omni 图中的主体外观。'], template: true, version: '7' },
  edit: { values: ['', '--edit https://example.com/reference.jpg'], effects: ['仅由正文生成。', 'V8 Edit Model 按描述编辑指定图像。'], template: true, version: '8.2' },
  p: { values: ['', '--p'], effects: ['没有在这条提示词里显式启用配置。', '显式启用账号的默认个性化配置，需账号已解锁。'] },
  r: { values: ['--r 2', '--r 4'], effects: ['以同一份提示词提交两个任务。', '以同一份提示词提交四个任务，GPU 消耗会增加。'], fixed: '--fast' },
  fast: { values: ['--fast', '--relax'], effects: ['使用 Fast GPU 时间。', '进入 Relax 队列；取决于套餐，改变的是排队方式。'] },
  turbo: { values: ['--fast', '--turbo'], effects: ['按常规 Fast 速度执行。', '支持的版本中更快执行，会消耗更多 Fast 时间。'], version: '7' },
  stealth: { values: ['--public', '--stealth'], effects: ['使用公开可见性。', '合格套餐可使用隐身，公开 Discord 频道仍会显示消息。'] },
  motion: { values: ['--motion low', '--motion high'], effects: ['更适合只让水面轻动、镜头基本稳定。', '更适合明显的运镜和动作幅度。'], body: 'Mist drifts across a lake as the camera moves forward' },
  loop: { values: ['--motion low', '--motion low --loop'], effects: ['允许视频停在新的画面。', '回到首帧，形成可循环播放的片段。'], body: 'Ripples travel across the still lake' },
  end: { values: ['--loop', '--end https://example.com/last-frame.jpg'], effects: ['以首帧收尾。', '使用你提供的独立图片收尾。'], template: true, body: 'Fog rolls slowly over the lake' },
  bs: { values: ['--bs 1', '--bs 4'], effects: ['生成一个视频便于快速试镜。', '一次得到四个视频，便于比较但更耗 GPU。'], body: 'Cloud reflections drift across the lake' },
  video: { values: ['--motion low --video', '--motion high --video'], effects: ['Discord 从该图片生成低运动版。', 'Discord 从同一张图片生成高运动版。'], body: 'Mist drifts across the lake', prefix: 'https://example.com/first-frame.jpg', template: true },
  niji: { values: ['--v 8.2', '--niji 7'], effects: ['使用通用模型生成。', '使用偏动漫、东亚插画的模型；差异来自模型本身。'], body: 'An illustrated moonlit village with paper lanterns' },
  v: { values: ['--v 7', '--v 8.2'], effects: ['用 V7 观察其构图和风格。', '同样描述可观察 V8.2 的审美和细节差异。'] },
};

const equivalent: Partial<Record<ParameterKey, ParameterKey>> = { sd: 'hd', relax: 'fast', public: 'stealth' };

export function searchHandbook(question: string) {
  const normalized = question.toLowerCase();
  const named = [...normalized.matchAll(/--([a-z][a-z0-9-]*)(?=\W|$)/g)].map(match => {
    const name = match[1];
    return Object.prototype.hasOwnProperty.call(aliases, name) ? aliases[name] : name;
  });
  return parameterKeys.map(key => {
    const { label, keywords } = definitionFor(key);
    const score = named.includes(key) ? 100 - named.indexOf(key) : [label, ...(keywords ?? '').split(' ')]
      .filter(word => word.length > 1 && normalized.includes(word.toLowerCase())).reduce((sum, word) => sum + word.length, 0);
    return { key, score };
  }).filter(item => item.score > 0).sort((left, right) => right.score - left.score).slice(0, 6).map(item => item.key);
}

export function retrieveHandbook(keys: ParameterKey[]) {
  const ids = keys.map(key => definitionFor(key).source as HandbookSource);
  const sources = [...new Set<HandbookSource>([...ids, 'version', 'list', 'basics', ...(keys.length ? [] : ['start'] as const)])];
  return {
    sources,
    notes: [
      ...keys.map(key => {
        const { source, label, help } = definitionFor(key);
        return { source, detail: `--${key} ${label}。\n${help}` };
      }),
      ...sources.flatMap(source => extraNotes[source] ? [{ source, detail: extraNotes[source] }] : []),
    ],
  };
}

export function askedNumericValues(question: string, key: ParameterKey, context: HandbookContext) {
  const { min, max, step } = definitionFor(key);
  if (min === undefined || max === undefined) return [];
  const names = [key, ...Object.entries(aliases).filter(([, canonical]) => canonical === key).map(([alias]) => alias)].join('|');
  const number = '(\\d+(?:\\.\\d+)?)';
  const explicit = [...question.matchAll(new RegExp(`--(?:${names})\\s+${number}`, 'gi'))].map(match => match[1]);
  const trailing = new RegExp(`--(?:${names})\\s+${number}\\s*(?:和|与|对比|到|或|vs\\.?)\\s*${number}`, 'i').exec(question);
  const values = [...new Set(trailing ? [trailing[1], trailing[2]] : explicit)];
  const upper = key === 'iw' && context.version === 'niji 7' ? 2 : max;
  return values.length === 2 && values.every(value => Number(value) >= min && Number(value) <= upper &&
    (step !== undefined || Number.isInteger(Number(value)))) ? values : [];
}

export function handbookExamples(keys: ParameterKey[], context: HandbookContext, question = ''): Comparison[] {
  const key = keys[0] ?? 's';
  const recipe = recipes[equivalent[key] ?? key];
  if (!recipe) return [];
  const useVersion = !['v', 'niji'].includes(key) && definitionFor(key).group !== 'video' && !(context.mode === 'video' && key === 'raw');
  const version = recipe.version ?? (context.version === 'video' ? '8.2' : context.version);
  const flag = useVersion ? version.startsWith('niji ') ? `--${version}` : `--v ${version}` : '';
  const common = recipe.body ?? 'An ivory ceramic cup on a walnut table, side window light';
  const asked = askedNumericValues(question, key, context);
  const values = asked.length ? asked.map(value => `--${key} ${value}`) : recipe.values;
  const discordVideo = context.platform === 'discord' && definitionFor(key).group === 'video' && key !== 'video';
  const prefix = recipe.prefix || (discordVideo ? 'https://example.com/first-frame.jpg' : '');
  return values.map((value, index) => {
    const comparison = asked.length && key !== 'seed' && Number(asked[0]) > Number(asked[1]) ? 1 - index : index;
    const effect = asked.length && key === 'r' ? `以相同提示词提交 ${asked[index]} 个任务。` : recipe.effects[comparison];
    return {
      label: value || '默认设置',
      prompt: [prefix, common, flag, recipe.fixed, value, discordVideo && '--video'].filter(Boolean).join(' '),
      effect,
      template: recipe.template || discordVideo,
    };
  });
}

export function localHandbookAnswer(question: string, context: HandbookContext): HandbookAnswer {
  const keys = searchHandbook(question);
  const { sources } = retrieveHandbook(keys);
  const main = keys.slice(0, 3).map(key => {
    const { label, help } = definitionFor(key);
    return `--${key}（${label}）\n${help}`;
  });
  return {
    answer: main.join('\n\n') || '先固定主体、描述和模型，每次只改变一个参数。下方以风格化 --s 为例，可用这个方法测试其他参数。也可以点开来源查看官方说明。',
    examples: handbookExamples(keys, context, question),
    sources: keys.length ? sources.slice(0, 4) : ['list', 'basics', 'start'],
  };
}

import { directions, directionLabels, examples, presets, refinements, scenes } from './catalog';
import type { Detail, Direction, Refinement } from './catalog';
import { compileParameters, formatPrompt, parsePrompt, quoteLiteralText } from './parameters';
import type { Settings } from './parameters';
import { hasNonLatinText, isEnglishPromptBody } from './promptLanguage';

export type StudioDraft = { brief: string; presetIds: string[]; settings: Settings };
export type Engine = 'local' | 'ai';

export type Variant = {
  direction: Direction;
  body: string;
  effect: string;
  tags: string[];
  prompt: string;
  translation?: string;
  aiModel?: string;
  core?: string;
  details?: Detail[];
};

export type Session = {
  id: string;
  createdAt: number;
  draft: StudioDraft;
  engine: Engine;
  scene: string;
  model: string;
  ratio: string;
  summary: string;
  warnings: string[];
  variants: Variant[];
};

export type AiVariant = Pick<Variant, 'direction' | 'body' | 'effect' | 'tags' | 'translation'>;
export type AiOutput = { model: string; summary: string; scene: string; variants: AiVariant[] };
export type AiRefinement = { result: Pick<AiVariant, 'direction' | 'body'>; action: Refinement };

const vague = /^(?:好看的?(?:图|图片|画面)?|一张(?:好看|漂亮|高级)(?:的)?(?:图|图片|照片|画面)|something (?:nice|beautiful)|a (?:nice|beautiful) (?:image|picture))$/i;
const mediumWords = [
  { type: 'watercolor', match: /水彩|watercolou?r/i },
  { type: 'clay', match: /黏土|粘土|claymation/i },
  { type: 'photography', match: /照片|摄影|胶片|photograph|photography|analog film/i },
];

export function prepareDraft(draft: StudioDraft) {
  const selected = presets.filter(preset => draft.presetIds.includes(preset.id))
    .sort((left, right) => draft.presetIds.indexOf(left.id) - draft.presetIds.indexOf(right.id));
  const chosenScenes = selected.filter(preset => preset.category === 'scene');
  const rawBrief = draft.brief.trim();
  if (!rawBrief && !selected.length) throw new Error('写下一句画面描述，或从预设和灵感开始。');
  const input = rawBrief ? parsePrompt(rawBrief) : { text: '', options: new Map<string, string>(), literalText: [], warnings: [] };
  const example = examples.find(item => item.brief.trim().replace(/[。.]$/, '') === input.text.replace(/[。.]$/, ''));
  const route = chosenScenes[0]?.id ?? example?.preset ?? scenes.find(item => item.match?.test(input.text))?.id ?? 'general';
  const scene = scenes.find(item => item.id === route) ?? scenes[scenes.length - 1];

  const hasLayout = /竖屏|手机壁纸|竖图|竖版|横版|横图|横幅|封面|海报|square|portrait orientation|wide banner|landscape orientation|vertical|wallpaper/i;
  const explicitRatio = /竖屏|手机壁纸|phone wallpaper|vertical screen/i.test(input.text) ? '9:16'
    : /横幅|wide banner/i.test(input.text) ? '16:9'
      : /方形|方图|square/i.test(input.text) ? '1:1'
        : /竖版|portrait orientation/i.test(input.text) ? '2:3'
          : /竖图|vertical/i.test(input.text) ? '4:5'
            : /横版|横图|landscape orientation/i.test(input.text) ? '16:9' : '';
  const parameters = compileParameters(input, draft.settings, explicitRatio || scene.ratio, scene.id === 'pattern');
  const warnings = [...parameters.warnings];
  const englishLiteralText = input.literalText.filter(literal => !hasNonLatinText(literal));
  const hasLocalizedLettering = input.literalText.some(hasNonLatinText) &&
    /标题|标语|文字|文案|字样|招牌|写上|写着|显示|署名|排字|lettering|title|headline|caption|says/i.test(input.text);
  const briefForExpansion = input.text.replace(/"([^"]+)"/g, (quoted, literal: string) => {
    if (!hasNonLatinText(literal)) return quoted;
    return hasLocalizedLettering ? 'an empty area for later lettering' : literal;
  });
  if (hasLocalizedLettering) {
    warnings.push('原描述中的非英文标题会留给后期排字，英文提示词会为它保留空间。');
  }

  if (chosenScenes.length > 1) warnings.push(`以「${scene.label}」为首要用途，可取消预设以切换方向。`);
  const explicitMedium = mediumWords.find(rule => rule.match.test(input.text))?.type;
  let preferredMedium = explicitMedium;
  const preferences = selected.filter(preset => preset.category !== 'scene').filter(preset => {
    if (!preset.medium) return true;
    if (preferredMedium && preferredMedium !== preset.medium) {
      warnings.push(`「${preset.label}」与优先媒介冲突，已沿用原描述或先选的媒介。`);
      return false;
    }
    preferredMedium = preset.medium;
    return true;
  });
  const styles = preferences.filter(preset => preset.category === 'style');
  const goals = preferences.filter(preset => preset.category === 'goal');
  const normalized = input.text.replace(/^(?:我想(?:要|做|生成|创作)?|想(?:做|生成|创作)|请(?:帮我)?(?:生成|创作|画))\s*/, '').trim().replace(/[。.!！]+$/, '');
  const exploratory = !normalized || vague.test(normalized);
  const literalBrief = example?.english ?? translateBrief(briefForExpansion);
  const limits = {
    physical: /产品|商品|必须|保留|证件|packshot|must|product/i.test(input.text) || scene.id === 'product',
    layout: hasLayout.test(input.text) || /留白|留.*(?:字|标题)|(?:empty|negative) space/i.test(input.text),
  };
  return { input, briefForExpansion, englishLiteralText, hasLocalizedLettering, scene, parameters, warnings, preferences, styles, goals, chosenScenes, example, exploratory, literalBrief, limits, explicitMedium, draft };
}

const phrases = [
  ['一个女生走在雨夜的城市街头', 'one woman walking along a rainy city street at night'],
  ['雨夜霓虹街道上的复古跑车', 'a vintage sports car on a neon-lit street on a rainy night'],
  ['雨夜等末班车的人', 'a lone person waiting for the last bus on a rainy night'],
  ['孤独里的一点希望', 'a small note of hope amid solitude'],
  ['穿红色雨衣', 'wearing a red raincoat'],
  ['右侧留标题位置', 'empty space on the right for a headline'],
  ['右侧留标题', 'empty space on the right for a headline'],
  ['右侧留白', 'open space on the right'],
  ['左侧留白', 'open space on the left'],
  ['右边留标题', 'empty space on the right for a headline'],
  ['左侧留标题位置', 'empty space on the left for a headline'],
  ['左上角留白', 'open space at the upper left'],
  ['保持自然肤质', 'natural skin texture'],
  ['电影氛围感', 'cinematic atmosphere'],
  ['电影感', 'cinematic atmosphere'],
  ['东京街头', 'a street in Tokyo'],
  ['城市街头', 'an urban street'],
  ['城市街道', 'a city street'],
  ['雨夜', 'rainy night'],
  ['复古跑车', 'a vintage sports car'],
  ['低角度拍摄', 'shot from a low angle'],
  ['留白', 'negative space'],
  ['霓虹灯', 'neon lights'],
  ['灰蓝色', 'muted blue-grey'],
  ['棕色杯沿', 'a brown rim'],
  ['米白茶杯', 'an ivory teacup'],
  ['竖图', 'vertical composition'],
  ['电商', 'ecommerce product imagery'],
  ['米白釉', 'ivory glaze'],
  ['米白色', 'ivory'],
  ['手作茶杯', 'a hand-thrown teacup'],
  ['茶杯', 'teacup'],
  ['梳妆台', 'a dressing table'],
  ['浅色背景', 'a pale background'],
  ['是一只', 'a single'],
  ['一只猫', 'one cat'],
  ['一只狗', 'one dog'],
  ['一名女生', 'one young woman'],
  ['一个女生', 'one young woman'],
  ['年轻女性', 'a young woman'],
  ['女性', 'a woman'],
  ['女生', 'a young woman'],
  ['猫咪', 'a cat'],
  ['猫', 'cat'],
  ['跑过', 'running across'],
  ['站在', 'standing in'],
  ['走在', 'walking along'],
  ['森林', 'forest'],
  ['玻璃', 'glass'],
  ['未来图书馆', 'a futuristic library'],
  ['霓虹', 'neon'],
  ['薄雾', 'light mist'],
  ['暖光', 'warm light'],
  ['自然光', 'natural light'],
  ['水彩插画', 'watercolor illustration'],
  ['水彩', 'watercolor'],
  ['油画', 'oil painting'],
  ['写实摄影', 'realistic photography'],
  ['红色', 'red'],
  ['黑色', 'black'],
  ['白色', 'white'],
  ['竖屏', 'vertical framing'],
  ['手机壁纸', 'framing for a phone wallpaper'],
  ['无缝', 'seamless'],
  ['茶叶纹样', 'a tea-leaf pattern'],
] as const;

const replacement = new Map<string, string>(phrases);
const phrasePattern = new RegExp([...replacement.keys()].sort((a, b) => b.length - a.length).join('|'), 'g');

function translateBrief(text: string) {
  return text.split(/("[^"]*")/).map(part => {
    if (part.startsWith('"')) return part;
    return part
      .replace(/^(?:我想(?:要|做|生成|创作)?|想(?:做|生成|创作)|请(?:帮我)?(?:生成|创作|画))\s*/, '')
      .replace(/(?:希望有|要有|给我做一张)/g, ' ')
      .replace(phrasePattern, phrase => ` ${replacement.get(phrase)} `)
      .replace(/[、，]/g, ', ').replace(/[。]/g, '. ')
      .replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1');
  }).join('').trim().replace(/[,. ]+$/, '');
}

type Prepared = ReturnType<typeof prepareDraft>;

function formatBody(body: string, prepared: Prepared) {
  const withText = quoteLiteralText(body, prepared.englishLiteralText);
  if (!prepared.hasLocalizedLettering || /(?:room|space|area|margin) (?:for|reserved for) (?:later |the )?(?:lettering|title|text|typography|headline)/i.test(withText)) {
    return withText;
  }
  return `${withText.replace(/[.,; ]+$/, '')}, with clear space for later lettering`;
}

function makeVariant(direction: Direction, core: string, details: Detail[], effect: string, prepared: Prepared): Variant {
  const unique = details.filter((detail, index) => details.findIndex(item => item[0] === detail[0]) === index);
  const body = formatBody([core, ...unique.map(detail => detail[1])].join(', '), prepared);
  if (!isEnglishPromptBody(body)) throw new Error('本地词表无法完整翻译这段描述，请在进阶设置选择智谱 AI 扩写，或使用英文输入。');
  return { direction, core, details: unique, effect, tags: unique.map(detail => detail[0]), body, prompt: formatPrompt(body, prepared.parameters) };
}

function localVariants(prepared: Prepared): Variant[] {
  const { scene, styles, goals, example, exploratory, literalBrief, limits } = prepared;
  if (prepared.parameters.version === 'video') {
    const core = literalBrief || 'A quiet landscape with reflections on lake water';
    const movements: Detail[] = [
      ['细微运动', 'subtle movement, the composition stays stable'],
      ['平稳推进', 'a slow controlled push-in with natural movement'],
      ['分层运动', 'foreground and background move at different speeds as the camera advances'],
    ];
    return directions.map((direction, index) => makeVariant(direction, core, [movements[index]], '通过镜头运动与画面层次变化来区分视频方向。', prepared));
  }
  const styleDetails = styles.flatMap(preset => preset.detail ? [preset.detail] : []);
  const goalDetails = goals.flatMap(preset => preset.detail ? [preset.detail] : []);
  const styleSpecifiesMedium = styles.some(preset => preset.medium);
  const descriptionSpecifiesMedium = Boolean(prepared.explicitMedium) || /油画|插画|漫画|版画|剪纸|oil painting|illustration|printmaking|paper.cut/i.test(prepared.input.text);
  const texture = styleSpecifiesMedium || descriptionSpecifiesMedium ? [] : [scene.medium];
  const common: Detail[] = [...texture, ...styleDetails, ...goalDetails];
  if (example?.preset === 'portrait' && /电影/.test(prepared.input.text) && !styles.some(style => style.id === 'cinematic')) {
    common.push(['电影质感', 'cinematic atmosphere with layered ambient light']);
  }

  const ideas = [
    { core: scene.id === 'general' ? 'A lone traveler waits under a warm bus shelter on a rainy blue-hour street' : scene.sample, effect: '从一个清楚的主体和易读的画面关系开始。' },
    { core: scene.id === 'general' ? 'A sunlit bookstore seen through an old wooden doorway, dust suspended in a shaft of light' : scene.sample, effect: '加入可见的空间层次和光线，让画面更完整。' },
    { core: scene.id === 'general' ? 'A tiny illuminated café stands on a rocky island above deep violet evening clouds' : scene.sample, effect: '用尺度或取景方式建立新的视觉方向。' },
  ];

  return directions.map((direction, index) => {
    const core = exploratory ? ideas[index].core : literalBrief || prepared.input.text;
    const extra = direction === 'faithful' ? (limits.layout ? [] : [scene.composition])
      : direction === 'enhanced' ? (limits.layout ? [scene.light] : [scene.composition, scene.light])
        : limits.physical || limits.layout
          ? [['独立布光方案', 'a narrow side highlight separates the subject from a softly shaded background'] as const]
          : [scene.creative];
    const effect = exploratory ? ideas[index].effect : direction === 'faithful' ? `保留原描述中的主体和场景，用${scene.label === '自由创作' ? '清楚的主体关系' : scene.label + '的视觉语言'}组织画面。`
      : direction === 'enhanced' ? `保留画面要求，通过${scene.light[0]}和主体层次让细节更可读。`
        : limits.physical || limits.layout ? '保留主要视觉与版面要求，用另一种布光拉开主体与背景。' : `用${scene.creative[0]}给原想法增加一处有意义的视觉变化。`;
    return makeVariant(direction, core, [...common, ...extra], effect, prepared);
  });
}

export function createSession(prepared: Prepared, result?: AiOutput): Session {
  const { scene, parameters, warnings, exploratory, draft } = prepared;
  const useAi = Boolean(result);
  const variants = result ? result.variants.map(variant => finishAiVariant(variant, prepared, result.model)) : localVariants(prepared);

  return {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    draft,
    engine: useAi ? 'ai' : 'local',
    scene: result?.scene || scene.label,
    model: parameters.version,
    ratio: parameters.ratio,
    summary: result?.summary || (exploratory ? '从当前预设或灵感方向开始，可继续补充主体和细节。' : `围绕「${scene.label}」组织三个方向，原始描述仍可编辑。`),
    warnings,
    variants,
  };
}

export function finishAiVariant(variant: AiVariant, prepared: Prepared, aiModel: string): Variant {
  const cleaned = variant.body.split(/("[^"]*")/).map(part => part.startsWith('"') ? part : part.replace(/\s+/g, ' ')).join('');
  const body = formatBody(cleaned, prepared);
  if (!isEnglishPromptBody(body)) {
    throw new Error('AI 返回的提示词含有非英文文字或额外指令，请重试。');
  }
  // If the app adds required lettering or a text-safe area, translate the final body on demand.
  const translation = body === cleaned.trim() ? variant.translation : undefined;
  return { ...variant, body, translation, aiModel, prompt: formatPrompt(body, prepared.parameters) };
}

export function refineLocal(variant: Variant, refinement: Refinement, prepared: Prepared): Variant {
  const [label, phrase] = refinements[refinement];
  const fallbackCore = variant.core ?? variant.body;
  const current = variant.details ?? [];
  const target = refinement === 'short' ? current.slice(0, 1)
    : refinement === 'natural' || refinement === 'cinematic'
      ? [...current.filter(detail => !/光|色/.test(detail[0])), [label, phrase] as const]
      : refinement === 'simple' ? [[label, phrase] as const]
        : [...current.filter(detail => detail[0] !== label), [label, phrase] as const];
  return makeVariant(variant.direction, fallbackCore, target, `在「${directionLabels[variant.direction].title}」的基础上应用「${label}」，保留主体、原始要求与参数。`, prepared);
}

export function externalAiInstruction(draft: StudioDraft) {
  const prepared = prepareDraft(draft);
  const preferenceText = presets.filter(preset => draft.presetIds.includes(preset.id)).map(preset => preset.label).join('、');
  return [
    '你是视觉创意指导。把下面的原始描述扩写成三条可直接粘贴到 Midjourney 的英文提示词。保留主体、数量、用途、动作和场景。给出完整中文译文和效果说明，每条全英文成品独占一个纯文本代码块。',
    '分别给出忠实表达、专业增强、创意探索。用能清楚看见的光线、构图、色彩、材质和媒介来实现创意。产品结构或版面有硬约束时，只变化光线或能独立比较的细节。',
    prepared.parameters.version === 'video' ? '这是图转视频提示词。写明主体动作、镜头运动和节奏，保留首帧构图。' : '这是图像提示词。',
    `英文标题用英文双引号保留。遇到非英文的图中文字，预留排字空间。按以下结构写成品，勿额外添加参数：${formatPrompt('[英文正文]', prepared.parameters)}`,
    `原始描述：${prepared.input.text || '请从下列预设出发，提出具体画面。'}`,
    `预设偏好：${preferenceText || '由创作任务决定'}`,
  ].join('\n\n');
}

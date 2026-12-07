import { aliases, definitionFor, isParameterKey, parameterKeys, resolutionKeys, speedKeys, videoKeys, visibilityKeys } from './parameterCatalog';
import type { ParameterKey } from './parameterCatalog';
import { hasNonLatinText } from './promptLanguage';

export const versions = ['8.2', '8.1', '7', '6.1', '6', 'niji 7', 'niji 6'] as const;
export type Version = typeof versions[number];
export type Platform = 'web' | 'discord';
export type OutputMode = 'image' | 'video';

export type Settings = {
  version: Version | '';
  ratio: string;
  raw: boolean;
  stylize: string;
  platform?: Platform;
  mode?: OutputMode;
  references?: string;
  startFrame?: string;
  parameters?: Partial<Record<ParameterKey, string>>;
};

export const defaults: Settings = { version: '', ratio: '', raw: false, stylize: '' };

export function versionLabel(version: string) {
  if (version === 'video') return '视频';
  return version.startsWith('niji ') ? `Niji ${version.slice(5)}` : `V${version}`;
}

export type PromptInput = { text: string; options: Map<string, string>; literalText: string[]; warnings: string[]; references?: string[] };

function isImageUrl(value: string) {
  if (!/^https?:\/\/[^\s,<>"]+$/i.test(value)) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function parsePrompt(brief: string): PromptInput {
  const normalized = brief.trim().replace(/^\/imagine(?:\s+prompt\s*:)?\s+/i, '').replace(/[“”「」『』]/g, '"');
  const tokens = [...normalized.matchAll(/"[^"]*"|(?:^|\s)--([a-z][a-z0-9-]*)(?=\s|$)/gi)].filter(token => token[1]);
  const first = tokens[0]?.index ?? normalized.length;
  const leading = normalized.slice(0, first).trim();
  const urlPrefix = /^(?:https?:\/\/\S+(?:\s+|$))+/i.exec(leading)?.[0] ?? '';
  const references = urlPrefix ? urlPrefix.trim().split(/\s+/) : [];
  const text = leading.slice(urlPrefix.length).trim();
  const options = new Map<string, string>();
  const warnings: string[] = [];

  for (const [index, token] of tokens.entries()) {
    const name = token[1].toLowerCase();
    const key = Object.prototype.hasOwnProperty.call(aliases, name) ? aliases[name] : name;
    const end = tokens[index + 1]?.index ?? normalized.length;
    const value = normalized.slice(token.index + token[0].length, end).trim();
    if (!isParameterKey(key)) {
      warnings.push(`暂未校验 --${name}，本次已略过。`);
      continue;
    }
    const previous = options.get(key);
    if (previous !== undefined && previous !== value) throw new Error(`输入里有两个不同的 --${key}，请保留一个。`);
    options.set(key, value);
  }

  if (!text) throw new Error('请先写下想看到的画面或镜头动作，再添加 Midjourney 参数。');
  if (/::\s*-?\d|[^\s:]::\s/.test(text)) throw new Error('工作台暂不处理正文 :: 权重，请用前景、景别或主体大小表达主次。');

  const literalText = [...text.matchAll(/"([^"]+)"/g)].map(match => match[1]);
  return { text, options, literalText, warnings, references };
}

export type PromptParameters = { version: Version | 'video'; ratio: string; prefix: string; suffix: string; warnings: string[] };
type Target = { mode: OutputMode; platform: Platform; version: Version };

export function getParameterTarget(options: Map<string, string>, settings: Settings): Target {
  const version = (options.has('niji') ? `niji ${options.get('niji') || '7'}` : (options.get('v') ?? (settings.version || versions[0]))) as Version;
  const mode = videoKeys.some(key => key !== 'raw' && options.has(key)) ? 'video' : settings.mode ?? 'image';
  const platform = options.has('video') ? 'discord' : settings.platform ?? 'web';
  return { version, mode, platform };
}

export function parameterAvailability(key: ParameterKey, target: Target) {
  const { version, mode, platform } = target;
  const v8 = version === '8.1' || version === '8.2';
  const niji = version.startsWith('niji ');
  if (mode === 'video') return key === 'video' && platform !== 'discord' ? 'Discord 自带图片时才需要 --video。'
    : videoKeys.some(value => value === key) ? '' : '请切换到图像提示词。';
  if (definitionFor(key).group === 'video') return '请切换到视频提示词。';
  if ((key === 'q' || key === 'turbo') && v8) return 'V8.1 / V8.2 不支持。';
  if (key === 'q' && niji) return '当前仅为常规 V6 系列和 V7 校验质量档位。';
  if ((key === 'oref' || key === 'ow') && version !== '7') return '仅 V7 支持。';
  if ((key === 'edit' || key === 'hd' || key === 'sd') && !v8) return '仅 V8.1 / V8.2 支持。';
  if (key === 'exp' && !(v8 || version === '7')) return '仅 V7 或 V8 系列支持。';
  if (key === 'draft' && !(version === '7' || (v8 && platform === 'web'))) return 'V7 支持；V8.1 / V8.2 仅网页版支持。';
  if (key === 'sv' && v8) return 'V8 采用默认风格参考算法；此处提供官方列明的 V6 / V7 档位。';
  return '';
}

export function parameterChoices(key: ParameterKey, version: Version) {
  if (key === 'q' && version !== '7') return ['0.5', '1', '2'];
  if (key === 'sv' && version !== '7' && version !== 'niji 7') return ['1', '2', '3', '4'];
  return definitionFor(key).choices;
}

const exclusionTranslations = new Map(Object.entries({
  文字: 'text', 文本: 'text', 字体: 'typography', 水印: 'watermark', 标志: 'logo',
  商标: 'logo', 人物: 'people', 行人: 'pedestrians', 人群: 'crowds', 边框: 'borders',
  背景: 'background', 车辆: 'vehicles', 建筑: 'buildings', 树木: 'trees',
}));

const shortcutFlags = new Set<ParameterKey>([...speedKeys, ...visibilityKeys, ...resolutionKeys, 'video']);
const directives = ['v', 'niji', 'ar', 'raw', 's', 'c', 'q', 'seed', 'no', 'sref', 'sw', 'sv', 'iw', 'hd', 'sd', 'tile', 'w', 'p', 'exp', 'oref', 'ow', 'edit', 'draft', 'r', ...speedKeys, ...visibilityKeys, 'motion', 'loop', 'end', 'bs', 'video'];

export function compileParameters(input: PromptInput, settings: Settings, suggestedRatio?: string, useTile = false): PromptParameters {
  const target = getParameterTarget(input.options, settings);
  const { version, mode, platform } = target;
  if (!versions.includes(version)) throw new Error('请选择工作台支持的 Midjourney 版本。');
  if (input.options.has('niji') && input.options.has('v')) throw new Error('--v 和 --niji 只能选择一个。');
  if ((input.options.has('v') || input.options.has('niji')) && settings.version && settings.version !== version) {
    throw new Error('描述与设置里的模型版本不同，请保留同一个版本。');
  }

  const warnings = [...input.warnings];
  const options = new Map<string, string>();
  for (const key of parameterKeys) {
    const configured = settings.parameters?.[key];
    if (configured !== undefined && !parameterAvailability(key, target)) options.set(key, configured.trim());
  }
  if (settings.raw) options.set('raw', '');
  if (mode === 'image' && settings.stylize !== '') options.set('s', settings.stylize);

  for (const [key, value] of input.options) {
    if (key === 'ar' && settings.ratio && settings.ratio !== value && mode === 'image') {
      throw new Error('描述与设置里的画面比例不同，请保留同一个比例。');
    }
    if (isParameterKey(key)) {
      const unavailable = parameterAvailability(key, target);
      if (unavailable) {
        warnings.push(`已略过 --${key}。${unavailable}`);
        continue;
      }
    }
    options.set(key, value);
  }

  // Typed values take precedence over another selected option in the same exclusive group.
  for (const group of [speedKeys, visibilityKeys, resolutionKeys]) {
    const manual = group.filter(key => input.options.has(key) && options.has(key));
    if (manual.length === 1) group.filter(key => key !== manual[0]).forEach(key => options.delete(key));
    if (group.filter(key => options.has(key)).length > 1) {
      throw new Error(`${group.map(key => `--${key}`).join(' / ')} 只能选择一个。`);
    }
  }

  const referenceText = (mode === 'video' ? settings.startFrame : settings.references)?.trim() ?? '';
  const references = [...new Set([...(input.references ?? []), ...(referenceText ? referenceText.split(/\s+/) : [])])];
  if (references.some(value => !isImageUrl(value))) throw new Error('参考图需要使用可公开访问的 HTTP 或 HTTPS 图片 URL。');
  if (mode === 'video' && references.length > 1) throw new Error('视频只使用一张首帧，独立尾帧请填在 --end。');
  if (mode === 'video' && platform === 'discord' && !references.length) throw new Error('Discord 的 --video 需要首帧图片 URL。');
  if (mode === 'video' && platform === 'discord') options.set('video', '');
  if (mode === 'video' && platform === 'web') warnings.push('在 Midjourney 网页的 Animate 区域添加首帧，再粘贴视频提示词。');

  const automaticRatio = options.has('edit') ? '' : suggestedRatio;
  const ratio = mode === 'image' ? (options.get('ar') ?? (settings.ratio || automaticRatio || '')) : '';
  if (mode === 'image') {
    if (options.has('ar') || ratio) {
      const match = /^(\d{1,6}):(\d{1,6})$/.exec(ratio);
      const limit = options.has('hd') ? 4 : 14;
      const width = Number(match?.[1]);
      const height = Number(match?.[2]);
      if (!(width > 0 && height > 0 && Math.max(width / height, height / width) <= limit)) {
        throw new Error(`画面比例需要为正整数，当前设置的最大长宽比是 ${limit}:1。`);
      }
      options.set('ar', ratio);
    }
    if (useTile && !options.has('edit')) options.set('tile', '');
    options.delete('v');
    options.delete('niji');
    if (version.startsWith('niji ')) options.set('niji', version.slice(5));
    else options.set('v', version);
  }

  if (options.has('tile') && options.has('edit')) throw new Error('--tile 不能与 --edit 同时使用。');
  if (options.has('loop') && options.has('end')) throw new Error('--loop 和独立尾帧 --end 只能选择一个。');
  if (options.has('r') && options.has('relax')) throw new Error('--repeat 仅支持 Fast / Turbo，请切换生成速度。');
  if (options.has('r') && !options.has('fast') && !options.has('turbo')) warnings.push('重复生成需要在 Midjourney 使用 Fast 或受支持的 Turbo 模式。');
  if (options.get('q') === '4' && options.has('oref')) throw new Error('V7 的 --q 4 与 Omni Reference 不兼容，请改选 1 或 2。');
  if (options.has('draft') && options.has('hd')) throw new Error('草稿阶段使用低分辨率，请关闭 --hd 后再生成。');

  for (const [key, dependency] of [['ow', 'oref'], ['sw', 'sref'], ['sv', 'sref']] as const) {
    if (options.has(key) && !options.has(dependency)) throw new Error(`--${key} 需要与 --${dependency} 同时使用。`);
  }
  if (options.has('iw') && !references.length && platform === 'discord') throw new Error('--iw 需要提示词开头的普通参考图 URL。');
  if (options.has('iw') && !references.length && platform === 'web') warnings.push('使用 --iw 时，请在 Midjourney 网页额外添加普通 Image Prompt。');

  for (const [key, value] of options) {
    if (!isParameterKey(key)) continue;
    const definition = definitionFor(key);
    if ((definition.toggle || shortcutFlags.has(key)) && value) throw new Error(`--${key} 后不需要数值。`);
    if (definition.min !== undefined) {
      const max = key === 'iw' && version === 'niji 7' ? 2 : definition.max!;
      const valid = definition.step ? /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) : /^\d+$/.test(value);
      if (!valid || Number(value) < definition.min || Number(value) > max) {
        throw new Error(`--${key} 的数值需要在 ${definition.min} 到 ${max} 之间。`);
      }
    }
    const choices = parameterChoices(key, version);
    if (choices && !choices.includes(value)) throw new Error(`--${key} 可选 ${choices.join('、')}。`);
  }

  for (const key of ['sref', 'oref', 'edit', 'end'] as const) {
    const value = options.get(key);
    if (value === undefined) continue;
    const parts = value.split(/\s+/);
    const limit = key === 'edit' ? 4 : key === 'sref' ? Infinity : 1;
    const valid = parts.every(part => {
      if (key !== 'sref') return isImageUrl(part);
      const bare = part.replace(/::\d+(?:\.\d+)?$/, '');
      return isImageUrl(bare) || /^(?:\d+|random)$/i.test(bare);
    });
    if (!valid || parts.length > limit) throw new Error(`--${key} 需要有效的参考图链接${key === 'sref' ? '或风格码' : ''}。`);
    const sv = options.get('sv');
    if (key === 'sref' && (version === '7' || version === 'niji 7') && sv && !['4', '6'].includes(sv) && parts.some(part => /^(?:\d+|random)/i.test(part))) {
      throw new Error('V7 的风格码或 random 只兼容 --sv 4 和 --sv 6。');
    }
  }

  if (options.has('no')) {
    const exclusions = options.get('no')!.split(/[,，、]/).map(item => item.trim()).filter(Boolean)
      .map(item => exclusionTranslations.get(item) ?? item);
    if (!exclusions.length || exclusions.some(hasNonLatinText)) throw new Error('--no 后请写英文排除词，例如 text, watermark。');
    const textConflict = /\b(?:text|letters?|lettering|words?|typography)\b/i;
    const remaining = input.literalText.some(literal => !hasNonLatinText(literal)) ? exclusions.filter(item => !textConflict.test(item)) : exclusions;
    if (remaining.length !== exclusions.length) warnings.push('保留了指定文字，已去掉与它冲突的文字排除词。');
    if (remaining.length) options.set('no', remaining.join(', '));
    else options.delete('no');
  }
  if (options.has('p') && !/^(?:[a-z\d]+(?:\s+[a-z\d]+)*)?$/i.test(options.get('p')!)) throw new Error('--p 需要有效的配置 ID 或代码。');

  const prefix = mode === 'video' && platform === 'web' ? '' : references.join(' ');
  const suffix = directives.filter(key => options.has(key)).map(key => {
    const value = options.get(key);
    return value ? `--${key} ${value}` : `--${key}`;
  }).join(' ');
  if (hasNonLatinText(`${prefix} ${suffix}`)) throw new Error('参数需使用英文。若链接包含非英文字符，请使用编码后的链接。');
  return { version: mode === 'video' ? 'video' : version, ratio, prefix, suffix, warnings };
}

export function formatPrompt(body: string, parameters: PromptParameters) {
  return [parameters.prefix, body, parameters.suffix].filter(Boolean).join(' ');
}

export function quoteLiteralText(body: string, literals: string[]) {
  const missing = literals.filter(literal => !body.includes(`"${literal}"`));
  if (!missing.length) return body.trim();
  return `${body.trim().replace(/[.,; ]+$/, '')}, with the exact text ${missing.map(literal => `"${literal}"`).join(' and ')}`;
}

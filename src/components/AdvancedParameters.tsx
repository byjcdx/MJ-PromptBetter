import { ChevronDown, HelpCircle, SlidersHorizontal } from 'lucide-react';
import { definitionFor, parameterGroups, parameterKeys, resolutionKeys, speedKeys, visibilityKeys } from '../studio/parameterCatalog';
import type { ParameterKey } from '../studio/parameterCatalog';
import { getParameterTarget, parameterAvailability, parameterChoices, parsePrompt, versionLabel, versions } from '../studio/parameters';
import type { Settings } from '../studio/parameters';
import { handbookSources } from '../studio/handbook';

type Props = {
  brief: string;
  settings: Settings;
  change: (settings: Settings) => void;
  ask: () => void;
  children: React.ReactNode;
};

const versionAndModeFields = new Set<ParameterKey>(['v', 'niji', 'ar', 'raw', 's', 'video']);
const compoundFields = new Set<ParameterKey>([...speedKeys, ...visibilityKeys, ...resolutionKeys]);

export default function AdvancedParameters({ brief, settings, change, ask, children }: Props) {
  const optionValues = settings.parameters ?? {};
  let typed = new Map<string, string>();
  try {
    typed = parsePrompt(brief).options;
  } catch {
    // The generator reports draft syntax errors on submit.
  }
  const target = getParameterTarget(typed, settings);
  const { mode, version, platform } = target;
  const image = mode === 'image';

  const setOption = (key: ParameterKey, value?: string) => {
    const parameters = { ...optionValues };
    if (value === undefined) delete parameters[key];
    else parameters[key] = value;
    change({ ...settings, parameters });
  };

  const renderChoice = (label: string, keys: readonly ParameterKey[], detail: string) => {
    const selected = keys.find(key => optionValues[key] !== undefined) ?? '';
    const disabled = keys.every(key => parameterAvailability(key, target));
    return (
      <label className="parameter-field">
        <span>{label} <code>{keys.map(key => `--${key}`).join(' / ')}</code></span>
        <select value={selected} disabled={disabled} onChange={event => {
          const value = event.target.value as ParameterKey | '';
          const parameters = { ...optionValues };
          keys.forEach(key => delete parameters[key]);
          if (value) parameters[value] = '';
          change({ ...settings, parameters });
        }}>
          <option value="">沿用默认</option>
          {keys.map(key => <option key={key} value={key} disabled={Boolean(parameterAvailability(key, target))}>{definitionFor(key).label}</option>)}
        </select>
        <small>{disabled ? parameterAvailability(keys[0], target) : detail}</small>
      </label>
    );
  };

  const renderParameter = (key: ParameterKey) => {
    const definition = definitionFor(key);
    const { label, help, min, step, placeholder, wide, toggle } = definition;
    const choices = parameterChoices(key, version);
    const max = key === 'iw' && version === 'niji 7' ? 2 : definition.max;
    const value = optionValues[key];
    const blocked = parameterAvailability(key, target);
    return (
      <label key={key} className={`parameter-field${wide ? ' parameter-wide' : ''}`}>
        <span>{toggle && <input type="checkbox" checked={value !== undefined && !blocked} disabled={Boolean(blocked)} onChange={event => setOption(key, event.target.checked ? '' : undefined)} />}{label} <code>--{key}</code></span>
        {key === 'p' && <span className="parameter-switch"><input type="checkbox" checked={value !== undefined} disabled={Boolean(blocked)} onChange={event => setOption(key, event.target.checked ? '' : undefined)} /> 启用个性化</span>}
        {!toggle && (choices ? (
          <select value={value ?? ''} disabled={Boolean(blocked)} onChange={event => setOption(key, event.target.value || undefined)}>
            <option value="">使用默认值</option>
            {value && !choices.includes(value) && <option value={value} disabled>已选 {value}（需重选）</option>}
            {choices.map(choice => <option key={choice} value={choice}>{choice}</option>)}
          </select>
        ) : (
          <input
            type={min === undefined ? 'text' : 'number'} min={min} max={max} step={step ?? 1} maxLength={1200}
            value={value ?? ''} disabled={Boolean(blocked) || (key === 'p' && value === undefined)}
            onChange={event => setOption(key, event.target.value || (key === 'p' ? '' : undefined))}
            placeholder={placeholder ?? (min !== undefined ? `${min}–${max}` : undefined)} autoComplete="off" spellCheck={false}
          />
        ))}
        <small>{blocked || help}</small>
      </label>
    );
  };

  return (
    <details className="advanced">
      <summary><SlidersHorizontal size={16} /><span>进阶设置</span><span className="advanced-meta">{image ? `${typed.get('ar') || settings.ratio || '自动画幅'} · ${versionLabel(version)}` : '视频提示词'}</span><ChevronDown size={16} /></summary>
      <div className="parameters-toolbar">
        <a className="text-button" href={handbookSources.list.url} target="_blank" rel="noreferrer">官方参数清单</a>
        <button type="button" className="text-button" onClick={ask}><HelpCircle size={15} /> 问参数助手</button>
      </div>
      <div className="settings-grid parameter-base">
        <label>成品类型
          <select value={settings.mode ?? 'image'} onChange={event => change({ ...settings, mode: event.target.value as Settings['mode'] })}>
            <option value="image">图像提示词</option>
            <option value="video">视频提示词</option>
          </select>
        </label>
        <label>粘贴到
          <select value={settings.platform ?? 'web'} onChange={event => change({ ...settings, platform: event.target.value as Settings['platform'] })}>
            <option value="web">Midjourney 网页</option>
            <option value="discord">Discord</option>
          </select>
        </label>
        <label>Midjourney 模型 <code>--v / --niji</code>
          <select disabled={!image} value={settings.version} onChange={event => change({ ...settings, version: event.target.value as Settings['version'] })}>
            <option value="">默认 V8.2</option>
            {versions.map(value => <option key={value} value={value}>{versionLabel(value)}</option>)}
          </select>
        </label>
        {children}
        <label>画面比例 <code>--ar</code>
          <input type="text" disabled={!image} value={settings.ratio} list="mj-ratios" maxLength={13} placeholder="按用途选择，或输入 4:5" onChange={event => change({ ...settings, ratio: event.target.value })} />
          <datalist id="mj-ratios">{['1:1', '4:5', '2:3', '3:2', '9:16', '16:9'].map(value => <option key={value} value={value} />)}</datalist>
        </label>
        <label>风格化程度 <code>--s</code>
          <input type="number" disabled={!image} min={0} max={1000} step={1} value={settings.stylize} placeholder="默认 100" onChange={event => change({ ...settings, stylize: event.target.value })} />
        </label>
        <label className="checkbox-label"><input type="checkbox" checked={settings.raw} onChange={event => change({ ...settings, raw: event.target.checked })} /><span>Raw 模式 <code>--raw</code></span></label>
      </div>
      {parameterGroups.map(([group, title]) => (
        <details key={group} className="parameter-group">
          <summary>{title}<ChevronDown size={15} /></summary>
          <div className="settings-grid parameter-grid">
            {group === 'composition' && renderChoice('输出清晰度', resolutionKeys, 'V8 图像模式下可选标准或高清。')}
            {group === 'jobs' && <>
              {renderChoice('GPU 速度', speedKeys, '可用速度取决于模型和 Midjourney 套餐。')}
              {renderChoice('作品可见性', visibilityKeys, 'Stealth 需要 Pro / Mega，公开 Discord 频道中的消息仍可见。')}
            </>}
            {(group === 'references' && image || group === 'video' && !image) && (
              <label className="parameter-field parameter-wide">
                <span>{image ? '普通参考图 URL' : '首帧图片 URL'}</span>
                <input type="text" value={(image ? settings.references : settings.startFrame) ?? ''} maxLength={1200} disabled={!image && platform === 'web'} placeholder={image ? '多张图片以空格分隔' : 'Discord 视频需要一张公开图片链接'} onChange={event => change({ ...settings, [image ? 'references' : 'startFrame']: event.target.value })} />
                <small>{image ? '链接会加入提示词开头。也可在 Midjourney 网页上传普通 Image Prompt。' : '网页在 Animate 区域添加首帧。Discord 会在提示词末尾加入 --video。'}</small>
              </label>
            )}
            {parameterKeys.filter(key => definitionFor(key).group === group && !versionAndModeFields.has(key) && !compoundFields.has(key)).map(renderParameter)}
            {group === 'video' && <p className="setting-note parameter-wide"><code>--video</code> 由 Discord 视频模式自动添加；视频分辨率在 Midjourney 网页设置中选择。</p>}
          </div>
        </details>
      ))}
      {typed.size > 0 && <p className="setting-note">正文尾部手写的参数会参与最终校验，请留意与当前设置的冲突。</p>}
    </details>
  );
}

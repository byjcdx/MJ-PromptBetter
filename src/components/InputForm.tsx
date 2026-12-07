import { ArrowRight, Command, ImagePlus, Loader2, Sparkles, Wand2, X } from 'lucide-react';
import type { FormEvent, KeyboardEvent, RefObject } from 'react';
import type { Engine, StudioDraft } from '../studio/generator';
import { presets } from '../studio/catalog';
import AdvancedParameters from './AdvancedParameters';
import type { Settings } from '../studio/parameters';

type Props = {
  draft: StudioDraft;
  engine: Engine;
  configured: boolean;
  modelLabel: string;
  pending: boolean;
  locked: boolean;
  field: RefObject<HTMLTextAreaElement>;
  changeBrief: (value: string) => void;
  changeSettings: (settings: Settings) => void;
  changeEngine: (engine: Engine) => void;
  removePreset: (id: string) => void;
  example: () => void;
  generate: () => void;
  askParameters: () => void;
};

function InputForm(props: Props) {
  const { draft, engine, configured, modelLabel, pending, locked, field, changeBrief, changeSettings, changeEngine, removePreset, example, generate, askParameters } = props;
  const canGenerate = Boolean(draft.brief.trim() || draft.presetIds.length);
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (canGenerate && !locked) generate();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <form className="panel composer" onSubmit={onSubmit} noValidate>
      <div className="panel-heading">
        <span className="panel-icon"><ImagePlus size={20} /></span>
        <div>
          <label htmlFor="brief" className="panel-title">创作描述</label>
          <p className="panel-subtitle">写下你想看到的画面，几个关键词也可以。</p>
        </div>
      </div>
      <div className="brief-field">
        <textarea
          ref={field} id="brief" rows={4} maxLength={1600} value={draft.brief}
          onChange={event => changeBrief(event.target.value)} onKeyDown={onKeyDown}
          placeholder="比如，一位女生走在雨夜的城市街头，想要电影般的氛围……"
        />
        {draft.presetIds.length > 0 && (
          <div className="selected-presets" aria-label="已选预设">
            {draft.presetIds.map(id => {
              const preset = presets.find(item => item.id === id);
              return preset && (
                <button type="button" key={id} className="selection" aria-label={`移除${preset.label}`} onClick={() => removePreset(id)}>
                  {preset.label}<X size={12} />
                </button>
              );
            })}
          </div>
        )}
        <div className="field-footer">
          <button type="button" className="text-button example-button" onClick={example}><Wand2 size={15} /> 试试示例</button>
          <div className="field-actions">
            {draft.brief && <button type="button" className="text-button" onClick={() => { changeBrief(''); field.current?.focus(); }}>清空</button>}
            <span className="char-count">{draft.brief.length} / 1600</span>
          </div>
        </div>
      </div>

      <div className="composer-actions">
        <span className="shortcut"><Command size={13} /> / Ctrl + Enter</span>
        <button className="primary-button generate-button" type="submit" disabled={!canGenerate || locked}>
          {pending ? <Loader2 size={17} className="spinner" /> : <Sparkles size={17} />}
          {pending ? '正在生成' : '生成提示词'}
          {!pending && <ArrowRight size={16} />}
        </button>
      </div>

      <AdvancedParameters brief={draft.brief} settings={draft.settings} change={changeSettings} ask={askParameters}>
        <label>生成模式
          <select value={engine} onChange={event => changeEngine(event.target.value as Engine)} disabled={locked}>
            <option value="local">本地规则预览</option>
            <option value="ai" disabled={!configured}>智谱 AI 扩写{modelLabel ? `（${modelLabel}）` : '（自动切换）'}{configured ? '' : ' · 未配置'}</option>
          </select>
        </label>
      </AdvancedParameters>
    </form>
  );
}

export default InputForm;

import { ChevronDown, Languages, Loader2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { Variant } from '../studio/generator';
import { readParameters } from '../studio/promptReading';

export type RequestTranslation = (body: string, signal: AbortSignal) => Promise<{ translation: string }>;
type Props = { variant: Variant; requestTranslation?: RequestTranslation };

export default function PromptReading({ variant, requestTranslation }: Props) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [translation, setTranslation] = useState(variant.translation ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  const translate = async () => {
    if (!requestTranslation || request.current || translation) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError('');
    try {
      const result = await requestTranslation(variant.body, controller.signal);
      if (typeof result.translation !== 'string' || !result.translation.trim()) {
        throw new Error('暂时无法翻译，请稍后重试。');
      }
      setTranslation(result.translation);
    } catch (problem) {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : '暂时无法翻译，请稍后重试。');
    } finally {
      if (!controller.signal.aborted) {
        request.current = null;
        setLoading(false);
      }
    }
  };

  const toggle = () => {
    setOpen(!open);
    if (!open) void translate();
  };
  const parameters = open ? readParameters(variant.prompt) : [];

  return (
    <div className="prompt-reading">
      <button
        type="button" className="text-button translation-button" aria-expanded={open} aria-controls={panelId}
        title={!translation && requestTranslation ? '将本卡英文正文发送给智谱补译' : undefined}
        onClick={toggle}
      >
        <Languages size={16} /> {open ? '收起中文翻译' : '中文翻译'} <ChevronDown size={14} />
      </button>

      <div id={panelId} className="translation-panel" hidden={!open}>
        <h4>中文译文</h4>
        {translation && <p className="translation-text">{translation}</p>}
        {loading && <p className="translation-state" role="status"><Loader2 size={15} className="spinner" /> 正在翻译英文正文</p>}
        {error && <div className="translation-state"><p role="alert">{error}</p><button className="text-button" type="button" disabled={!requestTranslation} onClick={() => void translate()}>重试翻译</button></div>}
        {!translation && !loading && !error && !requestTranslation && (
          <p className="translation-state">请在「AI 设置」配置智谱后获取译文。{variant.effect && `画面要点：${variant.effect}`}</p>
        )}
        {!translation && !loading && !error && requestTranslation && (
          <button className="text-button" type="button" onClick={() => void translate()}>获取译文</button>
        )}
        <h4>参数解读</h4>
        {parameters.length > 0 ? <dl className="parameter-readings">
          {parameters.map(parameter => (
            <div key={parameter.syntax}>
              <dt><code>{parameter.syntax}</code><span>{parameter.name}</span></dt>
              <dd>{parameter.effect}</dd>
            </div>
          ))}
        </dl> : <p className="translation-state">这条成品沿用 Midjourney 的默认参数。</p>}
      </div>
    </div>
  );
}

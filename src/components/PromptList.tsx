import { AlertCircle, Bookmark, Check, Copy, FileText, Layers, Loader2, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { aiModelLabel } from '../studio/aiModels';
import { directionLabels, refinements } from '../studio/catalog';
import type { Direction, Refinement } from '../studio/catalog';
import type { Session, Variant } from '../studio/generator';
import { hasNonLatinText } from '../studio/promptLanguage';
import PromptReading from './PromptReading';
import type { RequestTranslation } from './PromptReading';

type Props = {
  session: Session;
  requestTranslation?: RequestTranslation;
  busy: Direction | null;
  locked: boolean;
  error: string;
  openDirection: Direction | null;
  selectedRefinement: Refinement | null;
  copiedId: string;
  isSaved: (id: string) => boolean;
  onCopy: (id: string, prompt: string) => void;
  onSave: (id: string, variant: Variant) => void;
  onOpen: (direction: Direction | null) => void;
  onSelect: (refinement: Refinement) => void;
  onRefine: (direction: Direction) => void;
};

function PromptList({ session, requestTranslation, busy, locked, error, openDirection, selectedRefinement, copiedId, isSaved, onCopy, onSave, onOpen, onSelect, onRefine }: Props) {
  const icons = { faithful: FileText, enhanced: Layers, creative: Sparkles };
  return (
    <div className="result-grid">
      {session.variants.map(variant => {
        const Icon = icons[variant.direction];
        const label = directionLabels[variant.direction].title;
        const id = `${session.id}:${variant.direction}`;
        const open = openDirection === variant.direction;
        const saved = isSaved(id);
        const english = !hasNonLatinText(variant.prompt);

        return (
          <article className={`panel result-card result-${variant.direction}`} key={variant.direction} aria-label={label}>
            <div className="result-top">
              <span className="result-icon"><Icon size={18} /></span>
              <h3>{label}</h3>
              <button type="button" className={`icon-button${saved ? ' saved' : ''}`} title={saved ? '取消收藏' : '收藏'} aria-label={`${saved ? '取消收藏' : '收藏'}${label}`} aria-pressed={saved} onClick={() => onSave(id, variant)}>
                <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
              </button>
            </div>

            {variant.aiModel && <p className="variant-model">扩写模型 · {aiModelLabel(variant.aiModel)}</p>}
            <p className="result-effect">{variant.effect || directionLabels[variant.direction].description}</p>
            {english ? <>
              <pre className="prompt-text" lang="en"><code>{variant.prompt}</code></pre>
              <PromptReading key={variant.prompt} variant={variant} requestTranslation={requestTranslation} />
            </> : <p className="legacy-prompt">这条旧结果含有非英文文字。请使用上方描述重新生成。</p>}
            {variant.tags.length > 0 && <div className="feature-tags" aria-label="画面特征">{variant.tags.slice(0, 6).map(tag => <span key={tag}>{tag}</span>)}</div>}

            <div className="result-actions">
              <button type="button" disabled={locked || !english} className="outline-button" onClick={() => onOpen(open ? null : variant.direction)} aria-expanded={open}>
                <SlidersHorizontal size={15} /> 优化
              </button>
              <button type="button" className="outline-button copy-button" disabled={!english} onClick={() => onCopy(id, variant.prompt)} aria-label={`复制${label}提示词`}>
                {copiedId === id ? <Check size={15} /> : <Copy size={15} />}
                {copiedId === id ? '已复制' : '复制提示词'}
              </button>
            </div>

            {open && (
              <div className="refine-panel">
                <div className="refine-title"><h4>想调整哪里？</h4><button type="button" className="icon-button" onClick={() => onOpen(null)} aria-label="关闭优化"><X size={15} /></button></div>
                <div className="refine-options">
                  {Object.entries(refinements).map(([key, [title]]) => (
                    <button type="button" key={key} className="small-chip" aria-pressed={selectedRefinement === key} disabled={locked} onClick={() => onSelect(key as Refinement)}>{title}</button>
                  ))}
                </div>
                <button type="button" className="primary-button refine-button" disabled={!selectedRefinement || locked} onClick={() => onRefine(variant.direction)}>
                  {busy === variant.direction ? <Loader2 size={15} className="spinner" /> : <Sparkles size={15} />}
                  {busy === variant.direction ? '正在优化' : '优化当前提示词'}
                </button>
                {error && <p className="error-message refine-error" role="alert"><AlertCircle size={15} />{error}</p>}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default PromptList;

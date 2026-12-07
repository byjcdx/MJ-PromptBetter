import { ArrowUpRight, BookOpen, Check, HelpCircle, Copy, Loader2, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { requestStudio } from '../studio/aiClient';
import { aiModelLabel } from '../studio/aiModels';
import type { AiSettings } from '../studio/aiModels';
import { handbookSources, localHandbookAnswer, suggestedQuestions } from '../studio/handbook';
import type { HandbookAnswer, HandbookContext } from '../studio/handbook';
import { versionLabel } from '../studio/parameters';
import { copyText } from '../studio/storage';

type Turn = { question: string; result?: HandbookAnswer };
type Props = {
  open: boolean;
  close: () => void;
  configure: () => void;
  context: HandbookContext;
  settings: AiSettings;
  configured: boolean;
};

export default function ParameterAssistant({ open, close, configure, context, settings, configured }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [copied, setCopied] = useState('');
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  useEffect(() => {
    if (turns.length > 1 || turns[0]?.result) end.current?.scrollIntoView({ block: 'nearest' });
  }, [turns]);

  useEffect(() => () => request.current?.abort(), []);

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (!text || request.current) return;
    const previous = turns.filter(turn => turn.result).slice(-3);
    const controller = new AbortController();
    request.current = controller;
    setQuestion('');
    setTurns([...previous, { question: text }]);
    let result: HandbookAnswer;
    try {
      if (configured) {
        result = await requestStudio<HandbookAnswer>(settings, {
          operation: 'help',
          question: text,
          context,
          history: previous.map(turn => ({ question: turn.question, answer: turn.result!.answer.slice(0, 500) })),
        }, controller.signal);
      } else {
        result = localHandbookAnswer(text, context);
      }
    } catch (problem) {
      if (controller.signal.aborted) return;
      result = {
        ...localHandbookAnswer(text, context),
        notice: problem instanceof Error ? problem.message : 'AI 暂时无法回答。',
      };
    } finally {
      if (request.current === controller) request.current = null;
    }
    if (!controller.signal.aborted) setTurns([...previous, { question: text, result }]);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(question);
  };

  const dismiss = () => {
    request.current?.abort();
    request.current = null;
    setTurns(current => current.filter(turn => turn.result));
    close();
  };

  const copyExample = async (id: string, prompt: string) => {
    setCopyError('');
    try {
      await copyText(prompt);
      setCopied(id);
    } catch {
      setCopyError('复制失败，请选中示例并手动复制。');
    }
  };

  const busy = Boolean(turns.length && !turns[turns.length - 1].result);
  return (
    <dialog className="dialog parameter-assistant" ref={dialog} aria-labelledby="parameter-assistant-title" onClose={dismiss}>
      <div className="dialog-heading">
        <h2 id="parameter-assistant-title"><HelpCircle size={20} /> 参数助手</h2>
        <button type="button" className="icon-button" aria-label="关闭参数助手" onClick={() => dialog.current?.close()}><X size={19} /></button>
      </div>
      <div className="assistant-context">
        <span>{context.mode === 'video' ? '视频' : versionLabel(context.version)} · {context.platform === 'web' ? '网页' : 'Discord'}</span>
        {configured ? <span>{settings.model ? aiModelLabel(settings.model) : '智谱 · 自动切换'}</span> : (
          <button type="button" className="text-button" onClick={() => { dialog.current?.close(); configure(); }}>配置智谱 AI</button>
        )}
      </div>
      <div className="assistant-log" role="log" aria-label="参数问答" aria-live="polite">
        {!turns.length && <div className="assistant-start">
          <p>询问参数用法、版本兼容性，或比较同一提示词在不同设置下的效果。{!configured && '当前可查阅内置官方资料摘要。'}</p>
          <div className="assistant-suggestions">
            {suggestedQuestions.map(text => <button key={text} type="button" className="outline-button" onClick={() => void ask(text)}>{text}</button>)}
          </div>
          <a className="text-button" href={handbookSources.start.url} target="_blank" rel="noreferrer"><BookOpen size={15} /> Midjourney 官方入门教程 <ArrowUpRight size={14} /></a>
        </div>}
        {turns.map(({ question: text, result }, index) => (
          <article key={`${index}:${text}`} className="assistant-turn">
            <p className="assistant-question">{text}</p>
            {!result ? <p className="generation-progress"><Loader2 size={16} className="spinner" /> 正在查阅参数资料并组织示例</p> : (
              <div className="assistant-answer">
                <p className="assistant-model">{result.model ? aiModelLabel(result.model) : '官方资料速查'}</p>
                {result.notice && <p className="assistant-notice">{result.notice} 已显示官方资料速查。</p>}
                <p className="assistant-explanation">{result.answer}</p>
                {result.examples.length > 0 && <>
                  <h3>效果对比</h3>
                  <div className="assistant-examples">
                    {result.examples.map((example, variant) => {
                      const id = `${index}:${variant}:${text}`;
                      return <section className="assistant-example" key={id}>
                        <div><h4>{example.label}</h4><button type="button" className="icon-button" aria-label={`复制示例 ${example.label}`} onClick={() => void copyExample(id, example.prompt)}>{copied === id ? <Check size={16} /> : <Copy size={16} />}</button></div>
                        <pre className="prompt-text" lang="en"><code>{example.prompt}</code></pre>
                        <p>{example.effect}</p>
                        {example.template && <p className="assistant-model">将示例 URL 替换为你自己的公开图片链接。</p>}
                      </section>;
                    })}
                  </div>
                </>}
                <div className="assistant-sources" aria-label="官方来源">
                  {result.sources.map(source => (
                    <a key={source} href={handbookSources[source].url} target="_blank" rel="noreferrer">{handbookSources[source].title} <ArrowUpRight size={13} /></a>
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}
        <div ref={end} />
      </div>
      {copyError && <p className="assistant-notice" role="alert">{copyError}</p>}
      <form className="assistant-form" onSubmit={submit}>
        <label htmlFor="parameter-question">你的参数问题</label>
        <textarea id="parameter-question" placeholder="例如，服装海报用 --s 50 还是 --s 250？" rows={2} maxLength={700} value={question} onChange={event => setQuestion(event.target.value)} />
        <button type="submit" className="primary-button" disabled={busy || !question.trim()}><Send size={15} /> 提问</button>
      </form>
    </dialog>
  );
}

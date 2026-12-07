import { ArrowUpRight, Bookmark, BookOpen, Check, HelpCircle, AlertCircle, Copy, History, Moon, RotateCcw, Settings2, Sparkles, Sun, Trash2, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ParameterAssistant from './components/ParameterAssistant';
import AiSettingsDialog from './components/AiSettingsDialog';
import InputForm from './components/InputForm';
import Inspiration from './components/Inspiration';
import LoadingSpinner from './components/LoadingSpinner';
import Presets from './components/Presets';
import PromptList from './components/PromptList';
import PromptReading from './components/PromptReading';
import { requestStudio, studioApiUrl } from './studio/aiClient';
import { aiModelLabel, defaultAiSettings } from './studio/aiModels';
import type { AiSettings } from './studio/aiModels';
import { directionLabels, examples, presets } from './studio/catalog';
import type { Direction, Refinement } from './studio/catalog';
import { createSession, externalAiInstruction, finishAiVariant, prepareDraft, refineLocal } from './studio/generator';
import type { AiOutput, Engine, Session, StudioDraft, Variant } from './studio/generator';
import { getParameterTarget, parsePrompt, versionLabel } from './studio/parameters';
import { hasNonLatinText } from './studio/promptLanguage';
import { copyText, emptyDraft, readStorage, writeStorage } from './studio/storage';
import type { AppTheme, Favorite } from './studio/storage';

const logo = `${import.meta.env.BASE_URL}studio.svg`;

function App() {
  const [theme, setTheme] = useState<AppTheme>(() => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  const nextTheme = theme === 'light' ? 'dark' : 'light';
  const themeLabel = nextTheme === 'light' ? '日间' : '夜间';
  const [draft, setDraft] = useState(() => readStorage<StudioDraft>('draft', emptyDraft));
  const [history, setHistory] = useState(() => readStorage<Session[]>('history', []));
  const [favorites, setFavorites] = useState(() => readStorage<Favorite[]>('favorites', []));
  const [view, setView] = useState<'studio' | 'library'>('studio');
  const [libraryTab, setLibraryTab] = useState<'favorites' | 'history'>('favorites');
  const [enginePreference, setEnginePreference] = useState<Engine | null>(null);
  const [aiService, setAiService] = useState<{ configured: boolean } | null>(null);
  const [aiSettings, setAiSettings] = useState(defaultAiSettings);
  const [editingAi, setEditingAi] = useState(false);
  const [askingParameters, setAskingParameters] = useState(false);
  const configured = Boolean(aiService && (aiService.configured || aiSettings.apiKey));
  const engine = configured ? enginePreference ?? 'ai' : 'local';
  const modelLabel = aiSettings.model ? aiModelLabel(aiSettings.model) : '';
  let target = getParameterTarget(new Map(), draft.settings);
  if (draft.brief.trim()) {
    try {
      target = getParameterTarget(parsePrompt(draft.brief).options, draft.settings);
    } catch {
      // The composer reports invalid prompt syntax on submit.
    }
  }
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState<'generate' | Direction | null>(null);
  const [error, setError] = useState('');
  const [refineError, setRefineError] = useState('');
  const [notice, setNotice] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [openDirection, setOpenDirection] = useState<Direction | null>(null);
  const [refinement, setRefinement] = useState<Refinement | null>(null);
  const [replacement, setReplacement] = useState<{ brief: string; preset: string } | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const guide = useRef<HTMLDialogElement>(null);
  const confirm = useRef<HTMLDialogElement>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(studioApiUrl, { signal: controller.signal }).then(async response => {
      if (response.ok && response.headers.get('Content-Type')?.includes('application/json')) {
        const status = await response.json();
        if (typeof status.configured === 'boolean') setAiService({ configured: status.configured });
      }
    }).catch(() => {});
    return () => {
      controller.abort();
      activeRequest.current?.abort();
      window.clearTimeout(copyTimer.current);
    };
  }, []);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    const pageColor = getComputedStyle(root).getPropertyValue('--page').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', pageColor);
    writeStorage('theme', theme);
  }, [theme]);
  useEffect(() => { writeStorage('draft', draft); }, [draft]);
  useEffect(() => { writeStorage('history', history); }, [history]);
  useEffect(() => { writeStorage('favorites', favorites); }, [favorites]);
  useEffect(() => {
    if (replacement && !confirm.current?.open) confirm.current?.showModal();
  }, [replacement]);

  const showStudio = () => {
    setView('studio');
    window.scrollTo({ top: 0 });
  };

  const selectLibrary = () => {
    setView('library');
    window.scrollTo({ top: 0 });
  };

  const updateBrief = (brief: string) => {
    setDraft(current => ({ ...current, brief }));
    setError('');
  };

  const togglePreset = (id: string) => {
    setDraft(current => {
      const presetIds = current.presetIds.includes(id) ? current.presetIds.filter(value => value !== id) : [...current.presetIds, id];
      return { ...current, presetIds };
    });
    setError('');
  };

  const applyExample = (brief: string, preset: string) => {
    setDraft(current => ({
      ...current, brief,
      presetIds: [
        preset,
        ...current.presetIds.filter(id => presets.find(item => item.id === id)?.category !== 'scene'),
      ],
    }));
    setReplacement(null);
    confirm.current?.close();
    setError('');
    setNotice('已填入灵感，可以继续修改描述。');
    input.current?.focus();
  };

  const selectExample = (brief: string, preset: string) => {
    if (draft.brief.trim() && draft.brief.trim() !== brief) setReplacement({ brief, preset });
    else applyExample(brief, preset);
  };

  const tryExample = () => {
    const current = examples.findIndex(example => example.brief === draft.brief.trim());
    const next = examples[(current + 1) % examples.length];
    selectExample(next.brief, next.preset);
  };

  const generate = async () => {
    if (activeRequest.current) return;
    setError('');
    setNotice('');
    setCopiedId('');
    window.clearTimeout(copyTimer.current);
    setOpenDirection(null);
    setRefineError('');
    const controller = new AbortController();
    activeRequest.current = controller;
    setBusy('generate');
    try {
      const prepared = prepareDraft(draft);
      const remote = engine === 'ai' ? await requestStudio<AiOutput>(aiSettings, { draft }, controller.signal) : undefined;
      const result = createSession(prepared, remote);
      setSession(result);
      setHistory(current => [result, ...current].slice(0, 24));
      setView('studio');
      window.requestAnimationFrame(() => resultHeading.current?.focus());
    } catch (problem) {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : '暂时无法生成，请重试。');
    } finally {
      activeRequest.current = null;
      setBusy(null);
    }
  };

  const refine = async (direction: Direction) => {
    if (!session || !refinement || activeRequest.current) return;
    const result = session.variants.find(variant => variant.direction === direction);
    if (!result) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    setBusy(direction);
    setRefineError('');
    try {
      const prepared = prepareDraft(session.draft);
      const previous = { direction, body: result.body };
      const remote = engine === 'ai'
        ? await requestStudio<AiOutput>(aiSettings, { draft: session.draft, refinement: { result: previous, action: refinement } }, controller.signal)
        : undefined;
      const nextVariant = remote
        ? finishAiVariant(remote.variants[0], prepared, remote.model)
        : refineLocal(result, refinement, prepared);
      const next = { ...session, variants: session.variants.map(variant => variant.direction === direction ? nextVariant : variant) };
      setSession(next);
      setHistory(current => current.map(item => item.id === next.id ? next : item));
      setOpenDirection(null);
      setNotice(`已优化「${directionLabels[direction].title}」。`);
    } catch (problem) {
      if (!controller.signal.aborted) setRefineError(problem instanceof Error ? problem.message : '暂时无法优化，请重试。');
    } finally {
      activeRequest.current = null;
      setBusy(null);
    }
  };

  const translate = configured ? (body: string, signal: AbortSignal) =>
    requestStudio<{ translation: string }>(aiSettings, { operation: 'translate', body }, signal) : undefined;

  const applyAiSettings = (settings: AiSettings) => {
    setAiSettings(settings);
    setEnginePreference(null);
    setError('');
    setRefineError('');
    setNotice(settings.apiKey || settings.model ? 'AI 设置已应用。' : '已恢复默认 AI 设置。');
  };

  const copy = async (id: string, value: string, message = '提示词已复制，可以粘贴到 Midjourney。') => {
    try {
      await copyText(value);
      setCopiedId(id);
      setNotice(message);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => { setNotice(''); setCopiedId(''); }, 3200);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : '复制失败，请手动复制。');
    }
  };

  const copyAiGuide = () => {
    try {
      void copy('ai-guide', externalAiInstruction(session?.draft ?? draft), 'AI 扩写指令已复制，可以粘贴到对话 AI。');
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : '请先写下一句描述或选择预设。');
    }
  };

  const save = (id: string, variant: Variant) => {
    if (!session) return;
    const { scene, ratio, model } = session;
    const existing = favorites.some(item => item.id === id && item.item.prompt === variant.prompt);
    setFavorites(current => existing
      ? current.filter(item => item.id !== id)
      : [{ id, item: variant, scene, ratio, model }, ...current.filter(item => item.id !== id)].slice(0, 60));
    setNotice(existing ? '已取消收藏。' : '已收藏到此浏览器。');
  };

  const restore = (item: Session) => {
    setDraft(item.draft);
    setSession(item);
    setOpenDirection(null);
    setRefineError('');
    setError('');
    setView('studio');
    window.requestAnimationFrame(() => resultHeading.current?.focus());
  };

  return (
    <>
      <header className="topbar">
        <div className="site-width header-inner">
          <button type="button" className="brand" onClick={showStudio} aria-label="返回工作台">
            <img src={logo} alt="" width={36} height={36} />
            <span>Prompt Studio</span>
          </button>
          <nav className="topnav" aria-label="主导航">
            <button type="button" aria-current={view === 'studio' ? 'page' : undefined} onClick={showStudio}>创作工作台</button>
            <button type="button" aria-current={view === 'library' ? 'page' : undefined} onClick={selectLibrary}><Bookmark size={15} />我的收藏</button>
          </nav>
          <div className="header-actions">
            <button
              type="button" className="outline-button theme-button"
              aria-label={`切换到${themeLabel}模式`} title={`切换到${themeLabel}模式`}
              onClick={() => setTheme(nextTheme)}
            >
              {nextTheme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
              <span>{themeLabel}模式</span>
            </button>
            <button type="button" className="outline-button ai-settings-button" title="AI 设置" aria-label="AI 设置" disabled={Boolean(busy)} onClick={() => setEditingAi(true)}><Settings2 size={16} /><span>AI 设置</span></button>
            <button type="button" className="outline-button parameter-help-button" title="参数助手" aria-label="参数助手" onClick={() => setAskingParameters(true)}><HelpCircle size={16} /><span>参数助手</span></button>
            <button type="button" className="outline-button guide-button" onClick={() => guide.current?.showModal()}><BookOpen size={16} /><span>使用指南</span></button>
          </div>
        </div>
      </header>

      <main className="site-width">
        {view === 'studio' ? (
          <>
            <section className="hero" aria-labelledby="workspace-title">
              <div className="hero-orbit" aria-hidden="true"><span /><span /><span /><i /><i /><i /></div>
              <div className="hero-content">
                <span className="model-pill"><span /> Midjourney · {target.mode === 'video' ? '视频' : versionLabel(target.version)}</span>
                <h1 id="workspace-title">让创意成为<span>画面</span></h1>
                <p>用一句话描述想法，得到三种可直接使用的 Midjourney 提示词。</p>
              </div>
            </section>

            <div className="work-grid">
              <div className="studio-main">
                <InputForm
                  draft={draft} engine={engine} configured={configured} modelLabel={modelLabel} field={input}
                  pending={busy === 'generate'} locked={Boolean(busy)}
                  changeBrief={updateBrief} changeSettings={settings => { setDraft(current => ({ ...current, settings })); setError(''); }}
                  changeEngine={setEnginePreference} removePreset={togglePreset} example={tryExample} generate={() => void generate()} askParameters={() => setAskingParameters(true)}
                />
                {busy === 'generate' && <LoadingSpinner engine={engine} modelLabel={modelLabel} />}
                {error && <p className="error-message" role="alert"><AlertCircle size={17} />{error}</p>}
                <Presets current={draft.presetIds} toggle={togglePreset} />
              </div>

              <div className="studio-side">
                <Inspiration onSelect={selectExample} />
                <div className="mode-card">
                  <span className={`status-light${engine === 'ai' ? ' active' : ''}`} />
                  <div><h2>{engine === 'ai' ? 'AI 扩写模式' : '本地规则预览'}</h2><p>{engine === 'ai' ? (modelLabel || '优先使用智谱 GLM-4.7-Flash，繁忙时自动切换。') : '可在 AI 设置中配置智谱密钥与模型。'}</p></div>
                  <button type="button" className="icon-button" onClick={() => setEditingAi(true)} disabled={Boolean(busy)} title="配置智谱" aria-label="配置智谱"><Settings2 size={17} /></button>
                </div>
              </div>
            </div>

            {session && (
              <section className="results" aria-labelledby="result-title" aria-busy={Boolean(busy)}>
                <div className="section-heading">
                  <div className="section-title"><span className="panel-icon"><Sparkles size={20} /></span><div>
                    <h2 id="result-title" tabIndex={-1} ref={resultHeading}>为你生成的提示词</h2>
                    <p>{session.summary}</p>
                  </div></div>
                  <div className="section-actions">
                    <button type="button" className="text-button" disabled={Boolean(busy)} onClick={() => { setSession(null); setError(''); setOpenDirection(null); }}><X size={15} /> 清除结果</button>
                  </div>
                </div>
                <div className="result-meta">
                  <span>{session.scene}</span>{session.ratio && <span>{session.ratio}</span>}<span>{versionLabel(session.model)}</span>
                  <span>{session.engine === 'ai' ? 'AI 扩写' : '本地规则预览'}</span>
                </div>
                {session.warnings.length > 0 && <ul className="result-warnings">{session.warnings.map(warning => <li key={warning}><AlertCircle size={15} />{warning}</li>)}</ul>}
                <PromptList
                  session={session} requestTranslation={translate} locked={Boolean(busy)} busy={busy === 'generate' ? null : busy}
                  error={refineError} openDirection={openDirection} selectedRefinement={refinement} copiedId={copiedId}
                  isSaved={id => favorites.some(item => item.id === id && session.variants.some(variant => `${session.id}:${variant.direction}` === id && variant.prompt === item.item.prompt))}
                  onCopy={(id, value) => void copy(id, value)} onSave={save}
                  onOpen={direction => { setOpenDirection(direction); setRefinement(null); setRefineError(''); }} onSelect={setRefinement}
                  onRefine={direction => void refine(direction)}
                />
                <div className="results-footer">
                  {session.engine === 'local' && <button type="button" className="text-button" onClick={copyAiGuide}>{copiedId === 'ai-guide' ? <Check size={16} /> : <Copy size={16} />}{copiedId === 'ai-guide' ? '已复制扩写指令' : '复制 AI 扩写指令'}</button>}
                  <a className="text-button" href="https://www.midjourney.com/imagine" target="_blank" rel="noreferrer">打开 Midjourney <ArrowUpRight size={16} /></a>
                </div>
              </section>
            )}
          </>
        ) : (
          <section className="library" aria-labelledby="library-title">
            <div className="section-heading">
              <div className="section-title"><span className="panel-icon"><Bookmark size={20} /></span><div><h1 id="library-title">我的收藏</h1><p>收藏与最近的创作保存在此浏览器。</p></div></div>
              <button type="button" className="outline-button" onClick={showStudio}>返回工作台</button>
            </div>
            <div className="preset-tabs" aria-label="收藏或历史">
              <button type="button" aria-pressed={libraryTab === 'favorites'} onClick={() => setLibraryTab('favorites')}><Bookmark size={15} /> 已收藏 ({favorites.length})</button>
              <button type="button" aria-pressed={libraryTab === 'history'} onClick={() => setLibraryTab('history')}><History size={15} /> 历史记录 ({history.length})</button>
            </div>
            {error && <p className="error-message" role="alert"><AlertCircle size={17} />{error}</p>}
            {libraryTab === 'favorites' ? (
              <div className="library-grid">
                {favorites.length === 0 && <p className="panel empty-message">收藏生成结果后，就能在这里再次复制。</p>}
                {favorites.map(({ id, item, scene }) => (
                  <article className="panel library-card" key={id}>
                    <h2>{directionLabels[item.direction].title} <span>{scene}</span></h2>
                    {hasNonLatinText(item.prompt) ? <p className="legacy-prompt">这条旧收藏含有非英文文字。可从历史记录恢复原描述后重新生成。</p> : <>
                      <pre className="prompt-text" lang="en"><code>{item.prompt}</code></pre>
                      <PromptReading key={item.prompt} variant={item} requestTranslation={translate} />
                    </>}
                    <div className="library-actions">
                      <button type="button" className="outline-button" disabled={hasNonLatinText(item.prompt)} onClick={() => void copy(id, item.prompt)}>{copiedId === id ? <Check size={15} /> : <Copy size={15} />}{copiedId === id ? '已复制' : '复制提示词'}</button>
                      <button type="button" className="icon-button" aria-label="移除此收藏" onClick={() => setFavorites(current => current.filter(favorite => favorite.id !== id))}><Trash2 size={16} /></button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="library-grid">
                {history.length === 0 && <p className="panel empty-message">生成一次提示词后，这里会保留当时的描述和结果。</p>}
                {history.map(item => (
                  <article className="panel library-card" key={item.id}>
                    <h2>{item.scene} <span>{new Date(item.createdAt).toLocaleString('zh-CN', { dateStyle: 'medium', timeStyle: 'short' })}</span></h2>
                    <p>{item.draft.brief || item.summary}</p>
                    <div className="library-actions">
                      <button type="button" className="outline-button" disabled={Boolean(busy)} onClick={() => restore(item)}><RotateCcw size={15} />恢复创作</button>
                      <button type="button" className="icon-button" aria-label="移除此历史记录" onClick={() => setHistory(current => current.filter(entry => entry.id !== item.id))}><Trash2 size={16} /></button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="site-width footer"><span>Prompt Studio</span><a href="https://docs.midjourney.com/hc/en-us/articles/32859204029709-Parameter-List" target="_blank" rel="noreferrer">Midjourney 参数文档 <ArrowUpRight size={14} /></a></footer>
      <div className="status-region" role="status" aria-live="polite">{notice && <p><Check size={16} />{notice}</p>}</div>

      <ParameterAssistant open={askingParameters} close={() => setAskingParameters(false)} configure={() => setEditingAi(true)}
        context={target} settings={aiSettings} configured={configured} />
      {editingAi && <AiSettingsDialog current={aiSettings} service={aiService} onApply={applyAiSettings} onClose={() => setEditingAi(false)} />}
      <dialog ref={guide} className="dialog" aria-labelledby="guide-title">
        <div className="dialog-heading"><h2 id="guide-title">使用指南</h2><button type="button" className="icon-button" aria-label="关闭使用指南" onClick={() => guide.current?.close()}><X size={19} /></button></div>
        <ol>
          <li>写一句创作描述，或点击灵感卡快速填入一个想法。</li>
          <li>按需要选择场景、风格和创作目标。画幅和 Midjourney 生图版本可在「进阶设置」调整。</li>
          <li>比较三条成品。可以单独优化一条，再把提示词复制到 Midjourney 的 Imagine 输入栏。</li>
        </ol>
        <p>可复制的成品只包含英文。每张结果卡都可展开中文翻译与参数解读。本地预览使用有限词表，复杂的中文描述适合使用智谱模式。打开「AI 设置」填写智谱 API Key，可选择自动切换或指定扩写模型。结果卡会显示实际使用的扩写模型。</p>
        <a className="text-button" href="https://docs.midjourney.com/hc/en-us/articles/32023408776205-Prompt-Basics" target="_blank" rel="noreferrer">查看 Midjourney 官方提示词指南 <ArrowUpRight size={15} /></a>
      </dialog>
      <dialog ref={confirm} className="dialog small-dialog" aria-labelledby="confirm-title" onClose={() => setReplacement(null)}>
        <div className="dialog-heading"><h2 id="confirm-title">要替换当前描述吗？</h2><button type="button" className="icon-button" aria-label="关闭替换确认" onClick={() => confirm.current?.close()}><X size={19} /></button></div>
        <p>{replacement?.brief}</p>
        <div className="dialog-actions">
          <button type="button" className="outline-button" autoFocus onClick={() => confirm.current?.close()}>保留当前描述</button>
          <button type="button" className="primary-button" onClick={() => { if (replacement) applyExample(replacement.brief, replacement.preset); }}>使用这条灵感</button>
        </div>
      </dialog>
    </>
  );
}

export default App;

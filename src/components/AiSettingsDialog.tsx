import { AlertCircle, Check, Loader2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { requestStudio } from '../studio/aiClient';
import { aiModelLabel, defaultAiSettings, validAiKey, validAiModel, zhipuModels } from '../studio/aiModels';
import type { AiSettings } from '../studio/aiModels';

type Props = {
  current: AiSettings;
  service: { configured: boolean } | null;
  onApply: (settings: AiSettings) => void;
  onClose: () => void;
};

export default function AiSettingsDialog({ current, service, onApply, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [apiKey, setApiKey] = useState(current.apiKey);
  const [model, setModel] = useState(() => (
    !current.model || zhipuModels.some(item => item.id === current.model) ? current.model : 'custom'
  ));
  const [custom, setCustom] = useState(() => current.model);
  const [testing, setTesting] = useState(false);
  const [testedModel, setTestedModel] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    return () => request.current?.abort();
  }, []);

  const readSettings = () => {
    setError('');
    setTestedModel('');
    const settings = { apiKey: apiKey.trim(), model: model === 'custom' ? custom.trim() : model };
    if (settings.apiKey && !validAiKey(settings.apiKey)) {
      setError('API Key 格式有误，请粘贴智谱开放平台提供的密钥。');
      return null;
    }
    if (model === 'custom' && !validAiModel(settings.model)) {
      setError('请输入智谱提供的完整模型 ID。');
      return null;
    }
    if (!settings.apiKey && !service?.configured) {
      setError('请先填写智谱 API Key。');
      return null;
    }
    return settings;
  };

  const testConnection = async () => {
    const settings = readSettings();
    if (!settings || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setTesting(true);
    try {
      const result = await requestStudio<{ model: string }>(settings, { operation: 'test' }, controller.signal);
      setTestedModel(aiModelLabel(result.model));
    } catch (problem) {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : '连接测试失败。');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setTesting(false);
    }
  };

  const apply = (event: FormEvent) => {
    event.preventDefault();
    const settings = readSettings();
    if (settings) {
      onApply(settings);
      dialog.current?.close();
    }
  };

  const clearTest = () => {
    setError('');
    setTestedModel('');
  };

  return (
    <dialog ref={dialog} className="dialog ai-dialog" aria-labelledby="ai-settings-title" onClose={onClose}>
      <div className="dialog-heading">
        <h2 id="ai-settings-title">AI 设置</h2>
        <button type="button" className="icon-button" aria-label="关闭 AI 设置" onClick={() => dialog.current?.close()}><X size={19} /></button>
      </div>
      {service ? (
        <form onSubmit={apply}>
          <div className="settings-grid api-fields">
            <label>
              智谱 API Key
              <input
                type="password" value={apiKey} maxLength={512} autoComplete="off"
                placeholder={service.configured ? '留空使用本机配置的密钥' : '粘贴你的智谱 API Key'}
                aria-describedby="ai-key-note" disabled={testing}
                onChange={event => { setApiKey(event.target.value); clearTest(); }}
              />
            </label>
            <p id="ai-key-note">填写的密钥只在当前页面生效，刷新后需重新填写。</p>
            <label>
              扩写模型
              <select value={model} disabled={testing} onChange={event => { setModel(event.target.value); clearTest(); }}>
                <option value="">自动切换（优先 GLM-4.7-Flash）</option>
                {zhipuModels.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
                <option value="custom">自定义模型 ID</option>
              </select>
            </label>
            {model === 'custom' && <label>
              智谱模型 ID
              <input
                type="text" value={custom} maxLength={128} autoComplete="off" spellCheck={false}
                placeholder="例如 glm-5.4" disabled={testing}
                onChange={event => { setCustom(event.target.value); clearTest(); }}
              />
            </label>}
            <p>{model ? '生成、优化和补译将调用所选模型。调用权限与额度以智谱账号为准。' : '主模型暂时不可用时，会尝试 GLM-4-Flash-250414，再尝试 GLM-Z1-Flash。'}</p>
          </div>
          {error && <div className="error-message" role="alert"><AlertCircle size={17} />{error}</div>}
          {testedModel && <p className="connection-result" role="status"><Check size={16} /> 连接成功 · {testedModel}</p>}
          <div className="dialog-actions ai-dialog-actions">
            {(current.apiKey || current.model) && <button className="text-button reset-ai" type="button" disabled={testing} onClick={() => {
              onApply(defaultAiSettings);
              dialog.current?.close();
            }}>恢复默认</button>}
            <button type="button" className="outline-button" disabled={testing} onClick={() => void testConnection()}>
              {testing && <Loader2 size={15} className="spinner" />}
              {testing ? '正在测试' : '测试连接'}
            </button>
            <button type="submit" className="primary-button" disabled={testing}>应用设置</button>
          </div>
        </form>
      ) : <p>智谱调用需要本机 AI 服务。请用 <code>npm run dev</code> 或 <code>npm run preview</code> 打开工作台。</p>}
    </dialog>
  );
}

import type { AiSettings } from './aiModels';

export const studioApiUrl = './api/studio';

export async function requestStudio<T>(settings: AiSettings, input: object, signal: AbortSignal): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (settings.apiKey) headers.Authorization = `Bearer ${settings.apiKey}`;

  const response = await fetch(studioApiUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({ ...input, model: settings.model }),
    signal,
  });
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('本地 AI 服务不可用。可切换到本地预览。');
  }
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || '智谱暂时无法处理，请重试。');
  return payload;
}

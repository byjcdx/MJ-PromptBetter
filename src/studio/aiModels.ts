export const fallbackZhipuModels = ['glm-4.7-flash', 'glm-4-flash-250414', 'glm-z1-flash'] as const;

export const zhipuModels = [
  { id: fallbackZhipuModels[0], label: 'GLM-4.7-Flash' },
  { id: fallbackZhipuModels[1], label: 'GLM-4-Flash-250414' },
  { id: fallbackZhipuModels[2], label: 'GLM-Z1-Flash' },
  { id: 'glm-5.3-flash', label: 'GLM-5.3-Flash' },
] as const;

export type AiSettings = { apiKey: string; model: string };

export const defaultAiSettings: AiSettings = { apiKey: '', model: '' };

export function validAiModel(id: string) {
  return /^[a-z0-9][a-z0-9_.:-]{0,127}$/i.test(id);
}

export function validAiKey(key: string) {
  return /^[!-~]{1,512}$/.test(key);
}

export function aiModelLabel(id: string) {
  return zhipuModels.find(model => model.id === id.toLowerCase())?.label ?? id;
}

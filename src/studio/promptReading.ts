import { parsePrompt } from './parameters';
import { definitionFor, isParameterKey } from './parameterCatalog';

type ParameterReading = { syntax: string; name: string; effect: string };

const ratios: Record<string, string> = {
  '1:1': '正方形适合居中静物、头像和可平铺纹样。',
  '4:5': '竖图适合社媒和商品图，便于突出主体与上、下留白。',
  '2:3': '竖版画幅适合海报、封面和人像，能保留更多纵向环境。',
  '9:16': '长竖图适合手机壁纸和全屏内容，构图会更强调纵向层次。',
  '16:9': '宽画幅适合横幅、环境和电影剧照，可留出更多两侧空间。',
  '3:2': '横向摄影画幅在人物或物件两侧留出空间，同时保留环境信息。',
};

function ratioEffect(value: string) {
  const [width, height] = value.split(':').map(Number);
  return ratios[value] ?? (width === height ? ratios['1:1'] : width < height
    ? '竖画幅会更强调主体的纵向轮廓与上下空间。'
    : '横画幅会更强调场景的左右关系，方便保留两侧空间。');
}

export function readParameters(prompt: string): ParameterReading[] {
  let options: Map<string, string>;
  try {
    options = parsePrompt(prompt).options;
  } catch {
    return [];
  }

  return [...options].flatMap(([key, value]) => {
    const syntax = value ? `--${key} ${value}` : `--${key}`;
    if (key === 'ar') return [{ syntax, name: '画面比例', effect: ratioEffect(value) }];
    if (key === 's') {
      const comparison = Number(value) < 100 ? '相对默认值 100，通常会减少模型的美学发挥，让描述本身更突出。'
        : Number(value) > 100 ? '相对默认值 100，模型有更多空间发挥自己的审美，文字细节可能有所变化。'
          : '使用默认风格化程度，在正文描述和模型审美之间取平衡。';
      return [{ syntax, name: '风格化程度', effect: comparison }];
    }
    if (!isParameterKey(key)) return [];
    const definition = definitionFor(key);
    return [{ syntax, name: definition.label, effect: definition.help }];
  });
}

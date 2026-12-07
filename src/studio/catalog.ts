export type Category = 'scene' | 'style' | 'goal';
export type Direction = 'faithful' | 'enhanced' | 'creative';
export type Detail = readonly [label: string, phrase: string];

export const directions: readonly Direction[] = ['faithful', 'enhanced', 'creative'];
export const directionLabels: Record<Direction, { title: string; description: string }> = {
  faithful: { title: '忠实表达', description: '保留主体和画面要求，只补必要的视觉信息。' },
  enhanced: { title: '专业增强', description: '用构图、光线或材质提升画面的完成度。' },
  creative: { title: '创意探索', description: '保留创作意图，探索另一种观看方式。' },
};

type Preset = {
  id: string;
  category: Category;
  label: string;
  icon: string;
  detail?: Detail;
  medium?: string;
};

export const presets: Preset[] = [
  { id: 'portrait', category: 'scene', label: '人像摄影', icon: 'portrait' },
  { id: 'product', category: 'scene', label: '商业产品图', icon: 'product' },
  { id: 'interior', category: 'scene', label: '建筑空间', icon: 'architecture' },
  { id: 'concept', category: 'scene', label: '概念艺术', icon: 'concept' },
  { id: 'landscape', category: 'scene', label: '自然风光', icon: 'landscape' },
  { id: 'food', category: 'scene', label: '美食摄影', icon: 'food' },
  { id: 'poster', category: 'scene', label: '海报设计', icon: 'poster' },
  { id: 'character', category: 'scene', label: '角色设计', icon: 'portrait' },
  { id: 'editorial', category: 'scene', label: '文章插画', icon: 'poster' },
  { id: 'pattern', category: 'scene', label: '连续纹样', icon: 'pattern' },
  { id: 'social', category: 'scene', label: '社媒配图', icon: 'poster' },
  { id: 'cinematic', category: 'style', label: '电影质感', icon: 'film', detail: ['电影质感', 'cinematic tonal separation and a clear visual focal point'] },
  { id: 'photographic', category: 'style', label: '真实摄影', icon: 'camera', medium: 'photography', detail: ['真实摄影', 'photographic realism and natural surface texture'] },
  { id: 'fashion', category: 'style', label: '高级时尚', icon: 'fashion', detail: ['高级时尚', 'fashion editorial styling, deliberate silhouettes and tactile fabrics'] },
  { id: 'analog', category: 'style', label: '复古胶片', icon: 'analog', medium: 'photography', detail: ['复古胶片', 'fine analog film grain, restrained contrast and gentle highlight roll-off'] },
  { id: 'minimal', category: 'style', label: '极简主义', icon: 'minimal', detail: ['极简主义', 'a reduced palette and intentional negative space'] },
  { id: 'dream', category: 'style', label: '梦幻艺术', icon: 'dream', detail: ['梦幻艺术', 'luminous haze and soft transitions between near and distant shapes'] },
  { id: 'watercolor', category: 'style', label: '水彩插画', icon: 'paint', medium: 'watercolor', detail: ['水彩插画', 'translucent watercolor washes on textured paper'] },
  { id: 'cyberpunk', category: 'style', label: '赛博朋克', icon: 'concept', detail: ['赛博朋克', 'electric cyan and magenta accents against deep urban shadows'] },
  { id: 'clay', category: 'style', label: '黏土定格', icon: 'product', medium: 'clay', detail: ['黏土定格', 'hand-shaped clay forms with tiny fingerprints and soft miniature lighting'] },
  { id: 'detail', category: 'goal', label: '丰富画面细节', icon: 'detail', detail: ['丰富细节', 'small surface details concentrated around the focal subject'] },
  { id: 'mood', category: 'goal', label: '增强氛围感', icon: 'mood', detail: ['层次氛围', 'subtle tonal transitions and separation between foreground and background'] },
  { id: 'impact', category: 'goal', label: '强化视觉冲击', icon: 'impact', detail: ['视觉冲击', 'a strong silhouette framed by a concentrated area of tonal contrast'] },
  { id: 'soft', category: 'goal', label: '自然柔和光影', icon: 'soft', detail: ['柔和光影', 'large diffused light, gentle shadows and smoothly rolled highlights'] },
  { id: 'focus', category: 'goal', label: '突出画面主体', icon: 'focus', detail: ['突出主体', 'a single clear focal point with subordinate background detail'] },
  { id: 'story', category: 'goal', label: '增强故事性', icon: 'story', detail: ['叙事层次', 'visual traces of a moment that continues beyond the frame'] },
  { id: 'color', category: 'goal', label: '统一色彩风格', icon: 'paint', detail: ['统一色彩', 'a restrained palette with one recurring accent color'] },
];

type Scene = {
  id: string;
  label: string;
  ratio?: string;
  sample: string;
  medium: Detail;
  composition: Detail;
  light: Detail;
  creative: Detail;
  match?: RegExp;
};

export const scenes: Scene[] = [
  { id: 'pattern', label: '连续纹样', ratio: '1:1', sample: 'small botanical motifs with seed pods and curled leaves', medium: ['平面印刷', 'block-print repeat pattern'], composition: ['均匀排布', 'evenly spaced motifs at a consistent scale'], light: ['墨色与纸纹', 'crisp ink edges on uncoated paper'], creative: ['疏密节奏', 'alternating clusters and open spaces in a continuous repeat'], match: /平铺|无缝|纹样|seamless|repeat pattern/i },
  { id: 'poster', label: '海报设计', ratio: '2:3', sample: 'an inverted umbrella sheltering a small garden of new shoots', medium: ['图形海报', 'editorial poster design'], composition: ['版面层级', 'strong focal hierarchy and an uncluttered margin'], light: ['色块对比', 'bold solid color fields with crisp figure-ground separation'], creative: ['图形重心', 'an off-center visual anchor balanced by open space'], match: /海报|招贴|封面排版|poster/i },
  { id: 'product', label: '商业产品图', ratio: '4:5', sample: 'one hand-thrown ivory teacup with a rust-brown rim', medium: ['产品摄影', 'clean studio product photography'], composition: ['三分之四视角', 'three-quarter product view with clear edges'], light: ['材质侧光', 'soft raking light defines the finish and surface texture'], creative: ['剪影轮廓光', 'a narrow rim highlight traces the silhouette against an uncluttered backdrop'], match: /电商|产品|商品|广告主图|茶杯|香水|口红|包装|product|e-?commerce|perfume|teacup/i },
  { id: 'food', label: '美食摄影', ratio: '4:5', sample: 'one blood orange tart on a matte ceramic plate', medium: ['餐饮摄影', 'editorial food photography'], composition: ['俯拍排布', 'overhead arrangement with a clear main dish'], light: ['自然侧光', 'side window light reveals the food texture and edges'], creative: ['贴近餐桌的机位', 'a low table-height view isolates the main dish against gentle background blur'], match: /美食|甜点|餐盘|柑橘塔|菜单|料理|food photo|tart|dessert/i },
  { id: 'character', label: '角色设计', ratio: '2:3', sample: 'a badger mail carrier in a moss-green rain cape and round brass glasses', medium: ['角色设定', 'character concept illustration'], composition: ['完整剪影', 'full-body view with a readable silhouette'], light: ['结构光', 'broad soft light defines the silhouette and materials'], creative: ['动态姿态', 'a three-quarter pose with a clear gesture and readable costume layers'], match: /角色设计|角色设定|吉祥物|绘本角色|character design|mascot/i },
  { id: 'interior', label: '建筑空间', ratio: '3:2', sample: 'a glass library with warm reading rooms set among dense pines', medium: ['建筑视觉', 'architectural visualization'], composition: ['人眼视角', 'human eye-level perspective with clear foreground circulation'], light: ['空间明暗', 'soft ambient light with readable surfaces and material transitions'], creative: ['框景构图', 'a foreground architectural frame reveals the main volume and a deeper layer of space'], match: /图书馆|建筑|庭院|室内|空间设计|architecture|library|interior|courtyard/i },
  { id: 'editorial', label: '文章插画', ratio: '16:9', sample: 'three warm rooms beneath a city street showing the work that sustains it', medium: ['编辑插画', 'editorial illustration'], composition: ['视觉锚点', 'clear silhouettes and one dominant visual idea'], light: ['双色分层', 'a restrained two-color palette with clear foreground separation'], creative: ['象征性布局', 'a foreground symbol and a second layer of context create one visual metaphor'], match: /文章头图|议题|照护劳动|文章配图|editorial illustration|article illustration/i },
  { id: 'portrait', label: '人像摄影', ratio: '4:5', sample: 'a woman walking along a rain-soaked city street at night', medium: ['人像摄影', 'editorial portrait photography'], composition: ['自然景别', 'natural eye-level framing with a readable expression'], light: ['柔和轮廓光', 'soft edge light and natural skin texture'], creative: ['前景叙事', 'a layered point of view with soft out-of-focus foreground framing'], match: /人像|肖像|女生|女郎|女孩|女人|模特|人物写真|portrait|woman|model walking/i },
  { id: 'landscape', label: '自然风光', ratio: '16:9', sample: 'an isolated old salt shed overlooking coastal salt pans at dawn', medium: ['风景摄影', 'landscape photography'], composition: ['前后景层次', 'a clear foreground anchor and a layered distant horizon'], light: ['自然漫射光', 'soft natural light with atmospheric separation'], creative: ['框中框', 'a natural foreground frame leads the eye toward the distant focal point'], match: /山谷|盐场|荒野|风景|海岸|森林风光|landscape|mountains|coast/i },
  { id: 'concept', label: '概念艺术', ratio: '16:9', sample: 'a luminous full moon hanging unusually low over a sleeping city', medium: ['概念艺术', 'environment concept art'], composition: ['尺度对照', 'a clear scale cue and an uncluttered focal silhouette'], light: ['空间层次', 'ambient depth and a single contrasting direction of light'], creative: ['尺度反差', 'an unexpected scale relationship revealed from a distant point of view'], match: /概念艺术|奇幻|超现实|未来世界|悬浮|巨月|concept art|floating island|surreal/i },
  { id: 'social', label: '社媒配图', ratio: '4:5', sample: 'a single graphic botanical subject with a clean background', medium: ['社媒视觉', 'editorial social-media visual'], composition: ['明确留白', 'a clear visual anchor and room for a headline'], light: ['主次对比', 'clean tonal separation to remain legible at small sizes'], creative: ['缩略图构图', 'a tight crop with bold readable shapes and one dominant accent color'], match: /社媒|社交媒体|小红书|social media/i },
  { id: 'general', label: '自由创作', sample: 'a quiet city scene just after the rain', medium: ['画面表达', 'a clean and readable visual composition'], composition: ['明确主体', 'a clearly framed focal subject'], light: ['主光分离', 'directional light separates the subject from the surroundings'], creative: ['新视角', 'an unexpected viewing angle and restrained foreground layering'] },
];

export const inspiration = [
  {
    id: 'moon-city', title: '月亮降临城市', style: '超现实主义', preset: 'concept',
    brief: '一轮巨大的满月低悬在雨后的城市上方，从屋顶看去，一位远处的行人映在积水里。',
    english: 'A gigantic full moon hangs low over a rain-washed city, seen from a rooftop where the reflection of one distant pedestrian is visible in a puddle',
  },
  {
    id: 'forest-library', title: '森林中的未来图书馆', style: '建筑空间', preset: 'interior',
    brief: '一座未来图书馆藏在针叶林里，弧形玻璃映出薄雾，书架透出暖光。',
    english: 'A futuristic library hidden in a conifer forest, mist reflected in its curved glass wall, warm light glowing from the bookshelves',
  },
  {
    id: 'cloud-cafe', title: '云端咖啡馆', style: '奇幻场景', preset: 'concept',
    brief: '一间咖啡馆建在云层上方的悬浮岩岛上，黄昏，窗内透出温暖的光。',
    english: 'A small coffee shop on a rocky floating island above the clouds at dusk, warm light spilling from its windows',
  },
];

export const examples = [
  {
    brief: '一个女生走在雨夜的城市街头，希望有电影氛围感。',
    english: 'A woman walks along a rain-soaked city street at night',
    preset: 'portrait',
  },
  {
    brief: '给米白色手作茶杯做电商竖图，保留棕色杯沿，右侧留标题位置。',
    english: 'One hand-thrown teacup with ivory glaze and a brown rim, composed on the left with empty space on the right for a headline',
    preset: 'product',
  },
  ...inspiration,
];

export const refinements = {
  natural: ['更自然', 'soft ambient light, natural texture and restrained contrast'],
  cinematic: ['更有电影感', 'cinematic tonal separation with a motivated pool of light'],
  refined: ['更具高级感', 'purposeful negative space, subtle surface transitions and a restrained palette'],
  details: ['丰富细节', 'small material details concentrated around the main point of attention'],
  simple: ['简化画面', 'uncluttered framing with a quiet and subordinate background'],
  artistic: ['增强艺术感', 'intentional visual rhythm and a recurring accent color'],
  bold: ['更大胆的创意', 'a bold, high-contrast frame with a strong foreground edge'],
  short: ['缩短提示词', ''],
} as const;
export type Refinement = keyof typeof refinements;

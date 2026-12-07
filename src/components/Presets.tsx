import { useState } from 'react';
import { Aperture, Box, Building2, Camera, Cloud, Coffee, Droplets, Film, Focus, Image, Layers, Mountain, Paintbrush, ScanLine, Shirt, Sparkles, Square, Sun, UserRound, Zap } from 'lucide-react';
import { presets } from '../studio/catalog';
import type { Category } from '../studio/catalog';

const icons = {
  portrait: UserRound, product: Box, architecture: Building2, concept: Sparkles, landscape: Mountain,
  food: Coffee, poster: Image, pattern: Layers, film: Film, camera: Camera, fashion: Shirt,
  analog: Aperture, minimal: Square, dream: Cloud, paint: Paintbrush, detail: ScanLine,
  mood: Droplets, impact: Zap, soft: Sun, focus: Focus, story: Image,
};
const categories: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: '全部' }, { id: 'scene', label: '创作场景' }, { id: 'style', label: '视觉风格' }, { id: 'goal', label: '创作目标' },
];
const featured = ['portrait', 'product', 'interior', 'concept', 'cinematic', 'photographic', 'fashion', 'analog', 'detail', 'mood', 'impact', 'soft'];

export default function Presets({ current, toggle }: { current: string[]; toggle: (id: string) => void }) {
  const [category, setCategory] = useState<Category | 'all'>('all');
  const visible = category === 'all' ? featured.map(id => presets.find(item => item.id === id)!) : presets.filter(item => item.category === category);

  return (
    <section className="panel presets" aria-labelledby="preset-title">
      <div className="panel-heading">
        <span className="panel-icon preset-icon"><Sparkles size={19} /></span>
        <div>
          <h2 className="panel-title" id="preset-title">创作预设</h2>
          <p className="panel-subtitle">从场景、风格与目标给画面一点方向。</p>
        </div>
        <span className="selection-count">{current.length ? `已选 ${current.length} 项` : '可多选'}</span>
      </div>

      <div className="preset-tabs" aria-label="筛选预设">
        {categories.map(tab => (
          <button type="button" key={tab.id} aria-pressed={tab.id === category} onClick={() => setCategory(tab.id)}>{tab.label}</button>
        ))}
      </div>
      <div className="preset-grid">
        {visible.map(preset => {
          const Icon = icons[preset.icon as keyof typeof icons] ?? Sparkles;
          return <button type="button" key={preset.id} className="preset-chip" aria-pressed={current.includes(preset.id)} onClick={() => toggle(preset.id)}><Icon size={15} />{preset.label}</button>;
        })}
      </div>
    </section>
  );
}

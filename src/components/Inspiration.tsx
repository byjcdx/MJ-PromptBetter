import { ArrowUpRight, Compass } from 'lucide-react';
import { inspiration } from '../studio/catalog';

export default function Inspiration({ onSelect }: { onSelect: (brief: string, preset: string) => void }) {
  return (
    <aside className="panel inspiration" aria-labelledby="inspiration-title">
      <div className="panel-heading">
        <span className="panel-icon inspiration-icon"><Compass size={20} /></span>
        <div>
          <h2 className="panel-title" id="inspiration-title">灵感速取</h2>
          <p className="panel-subtitle">选一个起点，填入可编辑的描述。</p>
        </div>
      </div>
      <div className="inspiration-grid">
        {inspiration.map(item => (
          <button type="button" key={item.id} className="inspiration-card" onClick={() => onSelect(item.brief, item.preset)} aria-label={`使用灵感：${item.title}`}>
            <img src={`${import.meta.env.BASE_URL}inspiration/${item.id}.webp`} alt="" width={840} height={560} />
            <span className="inspiration-caption"><strong>{item.title}</strong><span>{item.style}</span></span>
            <span className="inspiration-arrow"><ArrowUpRight size={15} /></span>
          </button>
        ))}
      </div>
      <p className="inspiration-note">示意图用于启发构图与风格。</p>
    </aside>
  );
}

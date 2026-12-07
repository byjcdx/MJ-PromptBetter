import { Loader2 } from 'lucide-react';
import type { Engine } from '../studio/generator';

export default function LoadingSpinner({ engine, modelLabel }: { engine: Engine; modelLabel: string }) {
  return (
    <span className="generation-progress" role="status">
      <Loader2 className="spinner" size={19} />
      {engine === 'ai' ? (modelLabel ? `正在使用 ${modelLabel} 生成` : '正在生成，智谱模型繁忙时会自动尝试备选') : '正在整理创作方向和 Midjourney 参数'}
    </span>
  );
}

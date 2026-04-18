import { BaseNode } from './BaseNode';
import { Palette } from 'lucide-react';

export const DesignerNode = ({ data, selected }: any) => {
  return (
    <BaseNode 
      icon={Palette} 
      title="UI/UX Designer" 
      selected={selected}
      status={data.status}
    >
      <div className="space-y-2">
        <p className="text-xs text-text-secondary">Creates wireframes and design systems.</p>
        {data.result && (
          <div className="p-2 bg-bg-primary rounded border border-border text-[10px] font-mono text-purple-400">
            {data.result}
          </div>
        )}
      </div>
    </BaseNode>
  );
};

import { BaseNode } from './BaseNode';
import { Search } from 'lucide-react';

export const ResearcherNode = ({ data, selected }: any) => {
  return (
    <BaseNode 
      icon={Search} 
      title="Researcher" 
      selected={selected}
      status={data.status}
    >
      <div className="space-y-2">
        <p className="text-xs text-text-secondary">Gathers market data and technical requirements.</p>
        {data.result && (
          <div className="p-2 bg-bg-primary rounded border border-border text-[10px] font-mono text-cyan-400">
            {data.result}
          </div>
        )}
      </div>
    </BaseNode>
  );
};

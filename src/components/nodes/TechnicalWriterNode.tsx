import { BaseNode } from './BaseNode';
import { FileText } from 'lucide-react';

export const TechnicalWriterNode = ({ data, selected }: any) => {
  return (
    <BaseNode 
      icon={FileText} 
      title="Technical Writer" 
      selected={selected}
      status={data.status}
    >
      <div className="space-y-2">
        <p className="text-xs text-text-secondary">Drafts documentation and user guides.</p>
        {data.result && (
          <div className="p-2 bg-bg-primary rounded border border-border text-[10px] font-mono text-pink-400">
            {data.result}
          </div>
        )}
      </div>
    </BaseNode>
  );
};

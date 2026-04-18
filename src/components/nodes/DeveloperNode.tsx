import { BaseNode } from './BaseNode';
import { Code2 } from 'lucide-react';

export const DeveloperNode = ({ data, selected }: any) => {
  return (
    <BaseNode 
      icon={Code2} 
      title="Frontend Developer" 
      selected={selected}
      status={data.status}
    >
      <div className="space-y-2">
        <p className="text-xs text-text-secondary">Develops functional components and logic.</p>
        {data.result && (
          <div className="p-2 bg-bg-primary rounded border border-border text-[10px] font-mono text-blue-400">
            {data.result}
          </div>
        )}
      </div>
    </BaseNode>
  );
};

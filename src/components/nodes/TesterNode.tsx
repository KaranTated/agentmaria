import { BaseNode } from './BaseNode';
import { CheckSquare } from 'lucide-react';

export const TesterNode = ({ data, selected }: any) => {
  return (
    <BaseNode 
      icon={CheckSquare} 
      title="QA Tester" 
      selected={selected}
      status={data.status}
    >
      <div className="space-y-2">
        <p className="text-xs text-text-secondary">Runs unit tests and performs manual audits.</p>
        {data.result && (
          <div className="p-2 bg-bg-primary rounded border border-border text-[10px] font-mono text-orange-400">
            {data.result}
          </div>
        )}
      </div>
    </BaseNode>
  );
};

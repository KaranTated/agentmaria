import { BaseNode } from './BaseNode';
import { ClipboardList } from 'lucide-react';

export const PlannerNode = ({ data, selected }: any) => {
  return (
    <BaseNode 
      icon={ClipboardList} 
      title="Project Planner" 
      selected={selected}
      status={data.status}
    >
      <div className="space-y-2">
        <p className="text-xs text-text-secondary">Generates project structure and task breakdown.</p>
        {data.result && (
          <div className="p-2 bg-bg-primary rounded border border-border text-[10px] font-mono text-emerald-400">
            {data.result}
          </div>
        )}
      </div>
    </BaseNode>
  );
};

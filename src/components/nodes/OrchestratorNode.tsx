import { BaseNode } from './BaseNode';
import { Bot } from 'lucide-react';

export const OrchestratorNode = ({ id, data, selected }: any) => {
  return (
    <BaseNode 
      id={id}
      icon={Bot} 
      title="Orchestrator" 
      selected={selected}
      status={data.status}
    />
  );
};

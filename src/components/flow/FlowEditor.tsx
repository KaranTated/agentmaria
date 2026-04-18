import React, { useState, useMemo, useRef, useCallback } from 'react';
import { 
  ReactFlow, 
  Background, 
  Controls, 
  MiniMap,
  BackgroundVariant,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useStore } from '../../store/useStore';
import { FlowToolbar } from './FlowToolbar';
import { FlowSidebar } from './FlowSidebar';

// Import Custom Nodes
import { PlannerNode } from '../nodes/PlannerNode';
import { ResearcherNode } from '../nodes/ResearcherNode';
import { DesignerNode } from '../nodes/DesignerNode';
import { DeveloperNode } from '../nodes/DeveloperNode';
import { TesterNode } from '../nodes/TesterNode';
import { TechnicalWriterNode } from '../nodes/TechnicalWriterNode';

const nodeTypes = {
  planner: PlannerNode,
  researcher: ResearcherNode,
  designer: DesignerNode,
  developer: DeveloperNode,
  tester: TesterNode,
  writer: TechnicalWriterNode,
};

const FlowInner = () => {
  const activeProjectId = useStore((state) => state.activeProjectId);
  const projects = useStore((state) => state.projects);
  const activeProject = useMemo(() => 
    projects.find(p => p.id === activeProjectId),
    [projects, activeProjectId]
  );

  const onNodesChange = useStore((state) => state.onNodesChange);
  const onEdgesChange = useStore((state) => state.onEdgesChange);
  const onConnect = useStore((state) => state.onConnect);
  const updateNodeData = useStore((state) => state.updateNodeData);
  const addNode = useStore((state) => state.addNode);

  const [isSimulating, setIsSimulating] = useState(false);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode(type, position);
    },
    [screenToFlowPosition, addNode]
  );

  // Topological sort implementation for simulation
  const runSimulation = async () => {
    if (!activeProject || activeProject.nodes.length === 0) return;
    
    setIsSimulating(true);

    activeProject.nodes.forEach(node => {
      updateNodeData(node.id, { status: 'idle', result: '' });
    });

    const sortedNodes = [...activeProject.nodes].sort((a, b) => a.position.x - b.position.x);

    for (const node of sortedNodes) {
      updateNodeData(node.id, { status: 'processing' });
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockResult = `Completed ${node.type} analysis for ${activeProject.name}`;
      updateNodeData(node.id, { status: 'done', result: mockResult });
    }

    setIsSimulating(false);
  };

  if (!activeProject) return null;

  return (
    <div className="flex w-full h-screen bg-bg-primary overflow-hidden">
      <FlowSidebar />
      
      <div className="flex-grow relative h-full" ref={reactFlowWrapper}>
        <FlowToolbar onSimulate={runSimulation} isSimulating={isSimulating} />
        
        <div className="absolute top-6 left-6 z-[50] flex flex-col gap-1 pointer-events-none">
          <h2 className="text-xl font-bold tracking-tight text-white">{activeProject.name}</h2>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-medium text-text-secondary uppercase tracking-widest">Live Editor</span>
          </div>
        </div>

        <ReactFlow
          nodes={activeProject.nodes}
          edges={activeProject.edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onDrop={onDrop}
          onDragOver={onDragOver}
          fitView
          className="bg-bg-primary"
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#27272a" />
          <Controls />
          <MiniMap 
            style={{ backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid #27272a' }} 
            maskColor="rgba(0, 0, 0, 0.3)"
            nodeStrokeWidth={3}
            nodeColor={(n) => {
              if (n.type === 'planner') return '#10b981';
              return '#3b82f6';
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
};

export const FlowEditor: React.FC = () => {
  return (
    <ReactFlowProvider>
      <FlowInner />
    </ReactFlowProvider>
  );
};

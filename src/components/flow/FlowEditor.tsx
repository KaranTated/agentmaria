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
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Import Custom Nodes
import { PlannerNode } from '../nodes/PlannerNode';
import { ResearcherNode } from '../nodes/ResearcherNode';
import { DesignerNode } from '../nodes/DesignerNode';
import { DeveloperNode } from '../nodes/DeveloperNode';
import { TesterNode } from '../nodes/TesterNode';
import { TechnicalWriterNode } from '../nodes/TechnicalWriterNode';
import { OrchestratorNode } from '../nodes/OrchestratorNode';

import { 
  Plus, 
  Trash2, 
  LayoutGrid 
} from 'lucide-react';

const nodeTypes = {
  planner: PlannerNode,
  researcher: ResearcherNode,
  designer: DesignerNode,
  developer: DeveloperNode,
  tester: TesterNode,
  writer: TechnicalWriterNode,
  orchestrator: OrchestratorNode,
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
  const deleteNode = useStore((state) => state.deleteNode);

  const [isSimulating, setIsSimulating] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onNodeDragStop = useCallback(
    (event: React.MouseEvent, node: any) => {
      const dustbin = document.getElementById('dustbin-zone');
      if (!dustbin) return;

      const rect = dustbin.getBoundingClientRect();
      const isOverDustbin = (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      );

      if (isOverDustbin) {
        deleteNode(node.id);
      }
    },
    [deleteNode]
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
      updateNodeData(node.id, { status: 'done', result: 'Completed' });
    }

    setIsSimulating(false);
  };

  if (!activeProject) return null;

  return (
    <div className="flex w-full h-screen bg-bg-primary overflow-hidden">
      <div className="flex-grow relative h-full" ref={reactFlowWrapper}>
        <FlowToolbar onSimulate={runSimulation} isSimulating={isSimulating} />
        
        {/* Floating Header Info */}
        <div className="absolute top-6 left-6 z-[50] flex flex-col gap-1 pointer-events-none">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <LayoutGrid size={20} className="text-brand" />
            {activeProject.name}
          </h2>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Live Editor</span>
          </div>
        </div>

        {/* Floating Add Node Button */}
        <div className="absolute top-6 right-6 z-[60]">
          <button 
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="w-12 h-12 bg-brand hover:bg-brand-hover text-white rounded-2xl shadow-2xl flex items-center justify-center transition-all active:scale-95 group"
          >
            <Plus size={24} className={cn("transition-transform duration-300", showAddMenu && "rotate-45")} />
          </button>

          {showAddMenu && (
            <div className="absolute top-14 right-0 w-48 bg-bg-secondary border border-border rounded-xl shadow-2xl p-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <p className="text-[10px] uppercase tracking-widest font-bold text-text-tertiary p-2">New Node</p>
              {[
                { type: 'planner', name: 'Planner' },
                { type: 'researcher', name: 'Researcher' },
                { type: 'designer', name: 'Designer' },
                { type: 'developer', name: 'Developer' },
                { type: 'tester', name: 'Tester' },
                { type: 'writer', name: 'Writer' },
                { type: 'orchestrator', name: 'Orchestrator' },
              ].map((node) => (
                <button
                  key={node.type}
                  onClick={() => {
                    addNode(node.type, { x: 100, y: 100 });
                    setShowAddMenu(false);
                  }}
                  className="w-full flex items-center gap-3 p-2 hover:bg-bg-tertiary rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary transition-all"
                >
                  {node.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dustbin Zone */}
        <div 
          id="dustbin-zone"
          onDragOver={onDragOver}
          className="absolute bottom-10 right-10 z-[50] w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center text-red-500 hover:bg-red-500/20 hover:scale-110 transition-all shadow-2xl backdrop-blur-md"
          title="Drag node here to delete"
        >
          <Trash2 size={24} />
        </div>

        <ReactFlow
          nodes={activeProject.nodes}
          edges={activeProject.edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onNodeDragStop={onNodeDragStop}
          onDragOver={onDragOver}
          autoPanOnNodeDrag={false}
          fitView
          className="bg-bg-primary"
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#27272a" />
          <Controls />
          <MiniMap 
            position="bottom-left"
            style={{ backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid #27272a' }} 
            maskColor="rgba(0, 0, 0, 0.3)"
            nodeStrokeWidth={3}
            nodeColor="#3b82f6"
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

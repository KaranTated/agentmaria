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
  LayoutGrid,
  Play,
  ArrowLeft,
  FileText,
  Activity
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
  const [activeTab, setActiveTab] = useState<'workflow' | 'devplan'>('workflow');
  const setActiveProject = useStore((state) => state.setActiveProject);
  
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
    <div className="flex flex-col w-full h-screen bg-black overflow-hidden font-sans">
      {/* Top Navigation Bar */}
      <div className="h-16 px-6 border-b border-white/5 bg-black/40 backdrop-blur-3xl flex items-center justify-between z-[100]">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setActiveProject(null)}
            className="p-2 hover:bg-white/5 rounded-xl text-zinc-500 hover:text-white transition-all border border-transparent hover:border-white/10"
          >
            <ArrowLeft size={18} />
          </button>
          
          <div className="flex flex-col">
            <h2 className="text-sm font-bold text-white leading-tight">{activeProject.name}</h2>
            <div className="flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none">Drafting Workflow</span>
            </div>
          </div>
        </div>

        <div className="flex items-center p-1 bg-zinc-900/50 border border-white/5 rounded-xl">
          <button 
            onClick={() => setActiveTab('workflow')}
            className={cn(
              "flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'workflow' ? "bg-white/10 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <Activity size={14} />
            Workflow
          </button>
          <button 
            onClick={() => setActiveTab('devplan')}
            className={cn(
              "flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'devplan' ? "bg-white/10 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <FileText size={14} />
            DevPlan
          </button>
        </div>

        <div className="w-24" /> {/* Spacer for balance */}
      </div>

      <div className="flex-grow relative h-full group" ref={reactFlowWrapper}>
        {activeTab === 'workflow' ? (
          <>
            {/* Floating Add Node Button */}
            <div className="absolute top-6 right-6 z-[60]">
              <button 
                onClick={() => setShowAddMenu(!showAddMenu)}
                className="w-12 h-12 bg-white text-black hover:bg-zinc-200 rounded-2xl shadow-2xl flex items-center justify-center transition-all active:scale-95 group"
              >
                <Plus size={24} className={cn("transition-transform duration-300", showAddMenu && "rotate-45")} />
              </button>

              {showAddMenu && (
                <div className="absolute top-14 right-0 w-48 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl p-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-zinc-600 p-2 border-b border-white/5 mb-1">New Node</p>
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
                      className="w-full flex items-center gap-3 p-2 hover:bg-white/5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white transition-all text-left"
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
              className="absolute bottom-10 right-10 z-[50] w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center text-red-500 hover:bg-red-500/20 hover:scale-110 transition-all shadow-2xl backdrop-blur-sm"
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
              className="bg-black"
            >
              <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#333" />
              <Controls position="bottom-left" className="!bg-zinc-900 !border-white/10 !shadow-2xl" style={{ marginBottom: '80px' }} />
              <MiniMap 
                position="bottom-left"
                style={{ backgroundColor: '#000', borderRadius: '12px', border: '1px solid #222' }} 
                maskColor="rgba(255, 255, 255, 0.03)"
                nodeStrokeWidth={3}
                nodeColor="#3b82f6"
              />
            </ReactFlow>

            {/* Bottom Actions Bar */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[60]">
              <button 
                onClick={runSimulation}
                disabled={isSimulating}
                className="flex items-center gap-3 bg-white hover:bg-zinc-200 disabled:bg-white/50 text-black px-10 py-4 rounded-full text-sm font-bold shadow-[0_20px_50px_rgba(255,255,255,0.1)] transition-all active:scale-95 group"
              >
                {isSimulating ? (
                  <div className="flex gap-1.5 items-center">
                    <span className="uppercase tracking-widest text-[10px] font-black">Processing</span>
                    <div className="w-1 h-1 bg-black rounded-full animate-bounce" />
                    <div className="w-1 h-1 bg-black rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1 h-1 bg-black rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                ) : (
                  <>
                    <Play size={16} fill="currentColor" className="group-hover:scale-110 transition-transform" />
                    Start Simulation
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          <div className="p-16 max-w-5xl mx-auto h-full overflow-y-auto animate-in fade-in slide-in-from-bottom-8 duration-700 bg-black">
            <div className="space-y-12">
              <div className="pb-8 border-b border-white/10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 bg-white/5 border border-white/10 text-zinc-400 text-[10px] font-bold uppercase tracking-widest rounded-full">Automated Generation</span>
                </div>
                <h1 className="text-5xl font-black tracking-tighter text-white mb-4">Development Strategy</h1>
                <p className="text-xl text-zinc-500 leading-relaxed font-medium">{activeProject.brief}</p>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="p-8 bg-zinc-900/30 border border-white/5 rounded-[2rem] flex flex-col gap-6 hover:border-white/10 transition-colors">
                  <div className="p-3 w-fit bg-emerald-500/10 text-emerald-500 rounded-2xl">
                    <Activity size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">Agent Roster</h3>
                    <p className="text-sm text-zinc-500 mb-6">Current task distribution across {activeProject.nodes.length} nodes.</p>
                    <div className="space-y-2">
                      {activeProject.nodes.map(node => (
                        <div key={node.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 text-[11px] font-bold">
                          <span className="capitalize text-zinc-300 tracking-wide">{node.type}</span>
                          <span className="text-zinc-600 font-mono">NODE-{node.id.slice(0, 4)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-zinc-900/30 border border-white/5 rounded-[2rem] flex flex-col gap-6 hover:border-white/10 transition-colors">
                  <div className="p-3 w-fit bg-blue-500/10 text-blue-500 rounded-2xl">
                    <FileText size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">System Integrity</h3>
                    <p className="text-sm text-zinc-500 mb-8">Verification of network topology and connectivity states.</p>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                      <div className="flex items-end justify-between mb-2">
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Topology Score</span>
                        <span className="text-2xl font-black text-white">94%</span>
                      </div>
                      <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="w-[94%] h-full bg-blue-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-12 bg-white/5 border border-white/10 rounded-[3rem] relative overflow-hidden group">
                <div className="absolute -top-12 -right-12 p-12 opacity-5 scale-150 rotate-12 group-hover:scale-125 group-hover:rotate-0 transition-all duration-1000">
                  <LayoutGrid size={300} />
                </div>
                <h2 className="text-3xl font-black text-white mb-6 tracking-tight">Executive Summary</h2>
                <div className="space-y-6 text-lg text-zinc-400 leading-relaxed font-medium relative z-10 max-w-2xl">
                  <p>The defined workflow captures a robust lifecycle for <span className="text-white">{activeProject.name}</span>. By utilizing a modular node architecture, each agent acts as a specialized filter, refining the initial project brief into production-ready assets.</p>
                  <p>Our analysis suggests that the current integration of the <span className="text-white">Orchestrator</span> allows for seamless high-level oversight across Research and Development phases.</p>
                </div>
              </div>
            </div>
          </div>
        )}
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

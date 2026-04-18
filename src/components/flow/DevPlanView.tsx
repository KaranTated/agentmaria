import React from 'react';
import { useStore } from '../../store/useStore';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { 
  ClipboardList, 
  Search, 
  Palette, 
  Code2, 
  CheckSquare, 
  FileText, 
  Bot,
  CheckCircle2,
  Clock,
  AlertCircle,
  Activity
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const nodeIconMap: Record<string, any> = {
  planner: ClipboardList,
  researcher: Search,
  designer: Palette,
  developer: Code2,
  tester: CheckSquare,
  writer: FileText,
  orchestrator: Bot,
};

const NodeRenderer = ({ node, blackboard }: { node: any, blackboard: any }) => {
  const status = node.data?.status || 'idle';
  
  // Resolve blackboard slot based on type
  let result = '';
  if (node.type === 'orchestrator') {
    const core = blackboard.core_goal;
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-zinc-900/50 border border-white/5 rounded-2xl space-y-2">
            <h4 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Project Name</h4>
            <p className="text-xl font-bold text-white">{core.projectName || 'Undefined'}</p>
          </div>
          <div className="p-6 bg-zinc-900/50 border border-white/5 rounded-2xl space-y-2">
            <h4 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Reference Theme</h4>
            <p className="text-sm font-medium text-zinc-400">{core.reference || 'None specified'}</p>
          </div>
        </div>
        <div className="p-8 bg-zinc-900/50 border border-white/5 rounded-2xl space-y-4">
          <h4 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Mission Briefing</h4>
          <p className="text-zinc-300 leading-relaxed italic">"{core.description || 'Awaiting description...'}"</p>
        </div>
      </div>
    );
  }

  // Generic mapping
  const slotMap: Record<string, string> = {
    researcher: 'research_data',
    designer: 'ui_specs',
    developer: 'implementation_tasks',
    writer: 'tech_docs'
  };

  result = blackboard[slotMap[node.type]] || '';

  if (!result && status !== 'done') {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-zinc-500 gap-4 animate-in fade-in duration-500">
        <Clock size={48} className="opacity-20 translate-y-2" />
        <div className="text-center">
          <p className="font-bold text-lg text-zinc-400">Waiting for {node.type} implementation...</p>
          <p className="text-sm opacity-60">Run the simulation to generate output for this node.</p>
        </div>
      </div>
    );
  }

  if (node.type === 'developer') {
    return (
      <div className="rounded-2xl overflow-hidden border border-white/5 shadow-2xl animate-in zoom-in-95 duration-500">
        <SyntaxHighlighter
          language="typescript"
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: '24px',
            fontSize: '13px',
            lineHeight: '1.6',
            background: '#0a0a0a',
          }}
        >
          {result}
        </SyntaxHighlighter>
      </div>
    );
  }

  return (
    <div className="prose prose-invert prose-zinc max-w-none animate-in fade-in duration-700">
      <ReactMarkdown>{result}</ReactMarkdown>
    </div>
  );
};

export const DevPlanView: React.FC = () => {
  const activeProjectId = useStore((state) => state.activeProjectId);
  const projects = useStore((state) => state.projects);
  const selectedNodeId = useStore((state) => state.selectedNodeId);
  const setSelectedNodeId = useStore((state) => state.setSelectedNodeId);

  const activeProject = projects.find((p) => p.id === activeProjectId);
  const nodes = activeProject?.nodes || [];
  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!activeProject) return null;

  return (
    <div className="flex w-full h-full bg-black overflow-hidden">
      {/* Sidebar */}
      <div className="w-72 border-r border-white/5 flex flex-col bg-zinc-950/20">
        <div className="p-6 border-b border-white/5">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Project Nodes</h3>
        </div>
        <div className="flex-grow overflow-y-auto p-4 space-y-1">
          {nodes.map((node) => {
            const Icon = nodeIconMap[node.type as string] || Activity;
            const isSelected = selectedNodeId === node.id;
            
            const slotMap: Record<string, string> = {
              orchestrator: 'core_goal',
              researcher: 'research_data',
              designer: 'ui_specs',
              developer: 'implementation_tasks',
              writer: 'tech_docs'
            };
            const slotValue = activeProject.blackboard[slotMap[node.type as string] || ''];
            const isDone = node.type === 'orchestrator' 
              ? (slotValue?.projectName && slotValue?.description)
              : !!slotValue;

            return (
              <button
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left group",
                  isSelected 
                    ? "bg-white/10 text-white shadow-lg border border-white/10" 
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg transition-colors",
                  isSelected ? "bg-white/10 text-white" : "bg-white/5 group-hover:bg-white/10"
                )}>
                  <Icon size={16} />
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-xs font-bold truncate capitalize">{node.type}</p>
                  <p className="text-[9px] font-mono opacity-40">NODE-{node.id.slice(0, 4)}</p>
                </div>
                {isDone && (
                  <div className="text-emerald-500">
                    <CheckCircle2 size={14} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-grow overflow-y-auto bg-black scroll-smooth">
        {selectedNode ? (
          <div className="max-w-4xl mx-auto p-12 lg:p-20 space-y-12">
            <header className="space-y-4">
              <div className="flex items-center gap-3">
                <span className={cn(
                  "px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border",
                  selectedNode.data?.status === 'done' 
                    ? "bg-emerald-500/5 text-emerald-500 border-emerald-500/20" 
                    : "bg-white/5 text-zinc-500 border-white/10"
                )}>
                  {selectedNode.data?.status || 'idle'}
                </span>
                <span className="text-zinc-600 font-mono text-[10px]">ID: {selectedNode.id}</span>
              </div>
              <h2 className="text-4xl font-black tracking-tighter text-white capitalize">
                {selectedNode.type} Output
              </h2>
            </header>

            <NodeRenderer node={selectedNode} blackboard={activeProject.blackboard} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-zinc-600 gap-6">
            <div className="p-8 bg-zinc-900/20 border border-white/5 rounded-full opacity-20">
              <AlertCircle size={64} />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-zinc-400 mb-2">No Node Selected</h3>
              <p className="max-w-xs text-sm opacity-60">Select a node from the sidebar or double-click one in the workflow to view its detailed implementation plan.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

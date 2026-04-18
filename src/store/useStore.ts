import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  type Connection, 
  type Edge, 
  type EdgeChange, 
  type Node, 
  type NodeChange, 
  addEdge, 
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';

export interface Project {
  id: string;
  name: string;
  brief: string;
  nodes: Node[];
  edges: Edge[];
  createdAt: number;
}

interface AppState {
  projects: Project[];
   activeProjectId: string | null;
   selectedNodeId: string | null;
   
   // Actions
   addProject: (name: string, brief: string) => void;
   deleteProject: (id: string) => void;
   setActiveProject: (id: string | null) => void;
   setSelectedNodeId: (id: string | null) => void;
   deleteNode: (nodeId: string) => void;
  
  // Flow Actions for current active project
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (type: string, position: { x: number; y: number }) => void;
  addNodeAndConnect: (type: string, sourceNodeId: string) => void;
  updateNodeData: (nodeId: string, data: any) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      projects: [],
      activeProjectId: null,
      selectedNodeId: null,

      addProject: (name, brief) => {
        const id = crypto.randomUUID();
        const initialNodeId = crypto.randomUUID();
        
        const newProject: Project = {
          id,
          name,
          brief,
          nodes: [
            {
              id: initialNodeId,
              type: 'orchestrator',
              position: { x: 100, y: 100 },
              data: { status: 'idle', result: '' },
            }
          ],
          edges: [],
          createdAt: Date.now(),
        };
        set((state) => ({
          projects: [...state.projects, newProject],
          activeProjectId: id,
        }));
      },

      deleteProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          activeProjectId: state.activeProjectId === id ? null : state.activeProjectId,
        }));
      },

      setActiveProject: (id) => {
        set({ activeProjectId: id });
      },
      setSelectedNodeId: (id) => {
        set({ selectedNodeId: id });
      },

      deleteNode: (nodeId) => {
        const { activeProjectId, projects } = get();
        if (!activeProjectId) return;

        set({
          projects: projects.map((p) =>
            p.id === activeProjectId
              ? {
                  ...p,
                  nodes: p.nodes.filter((n) => n.id !== nodeId),
                  edges: p.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
                }
              : p
          ),
          selectedNodeId: get().selectedNodeId === nodeId ? null : get().selectedNodeId,
        });
      },

      onNodesChange: (changes) => {
        const { activeProjectId, projects } = get();
        if (!activeProjectId) return;

        set({
          projects: projects.map((p) =>
            p.id === activeProjectId
              ? { ...p, nodes: applyNodeChanges(changes, p.nodes) }
              : p
          ),
        });
      },

      onEdgesChange: (changes) => {
        const { activeProjectId, projects } = get();
        if (!activeProjectId) return;

        set({
          projects: projects.map((p) =>
            p.id === activeProjectId
              ? { ...p, edges: applyEdgeChanges(changes, p.edges) }
              : p
          ),
        });
      },

      onConnect: (connection) => {
        const { activeProjectId, projects } = get();
        if (!activeProjectId) return;

        set({
          projects: projects.map((p) =>
            p.id === activeProjectId
              ? { ...p, edges: addEdge(connection, p.edges) }
              : p
          ),
        });
      },

      addNode: (type, position) => {
        const { activeProjectId, projects } = get();
        if (!activeProjectId) return;

        const newNode = {
          id: crypto.randomUUID(),
          type,
          position,
          data: { status: 'idle', result: '' },
        };

        set({
          projects: projects.map((p) =>
            p.id === activeProjectId
              ? { ...p, nodes: [...p.nodes, newNode] }
              : p
          ),
        });
      },

      addNodeAndConnect: (type, sourceNodeId) => {
        const { activeProjectId, projects } = get();
        if (!activeProjectId) return;

        const project = projects.find(p => p.id === activeProjectId);
        if (!project) return;

        const sourceNode = project.nodes.find(n => n.id === sourceNodeId);
        if (!sourceNode) return;

        const newNodeId = crypto.randomUUID();
        const newNode = {
          id: newNodeId,
          type,
          position: { 
            x: sourceNode.position.x + 300, 
            y: sourceNode.position.y 
          },
          data: { status: 'idle', result: '' },
        };

        const newEdge = {
          id: `e-${sourceNodeId}-${newNodeId}`,
          source: sourceNodeId,
          target: newNodeId,
        };

        set({
          projects: projects.map((p) =>
            p.id === activeProjectId
              ? { 
                  ...p, 
                  nodes: [...p.nodes, newNode],
                  edges: [...p.edges, newEdge]
                }
              : p
          ),
        });
      },

      updateNodeData: (nodeId, data) => {
        const { activeProjectId, projects } = get();
        if (!activeProjectId) return;

        set({
          projects: projects.map((p) =>
            p.id === activeProjectId
              ? {
                  ...p,
                  nodes: p.nodes.map((n) =>
                    n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
                  ),
                }
              : p
          ),
        });
      },
    }),
    {
      name: 'pm-dashboard-storage',
    }
  )
);

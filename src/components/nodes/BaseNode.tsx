import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { type LucideIcon } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface BaseNodeProps {
  icon: LucideIcon;
  title: string;
  children?: React.ReactNode;
  selected?: boolean;
  status?: 'idle' | 'processing' | 'done' | 'error';
  className?: string;
}

export const BaseNode: React.FC<BaseNodeProps> = ({ 
  icon: Icon, 
  title, 
  children, 
  selected, 
  status = 'idle',
  className 
}) => {
  return (
    <div className={cn(
      "min-w-[220px] bg-bg-secondary border border-border rounded-xl shadow-2xl transition-all duration-300",
      selected && "ring-2 ring-brand border-brand/50 scale-105 z-50",
      status === 'processing' && "animate-pulse border-brand",
      status === 'done' && "border-emerald-500/50",
      className
    )}>
      {/* Input Handle */}
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!w-3 !h-3 !bg-brand"
      />

      {/* Header */}
      <div className="p-3 border-b border-border flex items-center gap-3 bg-bg-tertiary/30 rounded-t-xl">
        <div className={cn(
          "p-2 rounded-lg",
          status === 'done' ? "bg-emerald-500/10 text-emerald-500" : "bg-brand/10 text-brand"
        )}>
          <Icon size={18} />
        </div>
        <span className="font-semibold text-sm tracking-tight">{title}</span>
        
        {status === 'processing' && (
          <div className="ml-auto flex gap-1">
            <div className="w-1.5 h-1.5 bg-brand rounded-full animate-bounce" />
            <div className="w-1.5 h-1.5 bg-brand rounded-full animate-bounce [animation-delay:0.2s]" />
            <div className="w-1.5 h-1.5 bg-brand rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {children}
      </div>

      {/* Output Handle */}
      <Handle 
        type="source" 
        position={Position.Right} 
        className="!w-3 !h-3 !bg-brand"
      />
    </div>
  );
};

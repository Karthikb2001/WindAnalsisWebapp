import React from 'react';
import { FilePlus, FolderOpen, Zap, Trash2 } from 'lucide-react';

export function HomePage({ onNewProject, onOpenProject }: { onNewProject: () => void, onOpenProject: () => void }) {
  // Mock recent files
  const recent = [
    { name: 'Sample Building.proj', path: 'C:/Projects/Wind/Sample Building.proj', date: '10/24/2023' }
  ];

  return (
    <div className="flex h-screen bg-[#f4f6f9] overflow-hidden">
      {/* Left Panel */}
      <div className="w-[380px] bg-[#1a3a5c] flex flex-col p-11 shrink-0 overflow-y-auto hidden md:flex">
        <div className="mb-11">
          <div className="text-white text-6xl mb-2">--</div>
          <h1 className="text-white text-3xl font-bold font-['Segoe_UI']">Wind Analysis</h1>
          <div className="text-[#aac4e0] text-sm mt-1">ASCE 7-16 · Chapter 27 · MWFRS</div>
        </div>
        
        <div className="h-px bg-white/15 mb-6"></div>
        
        <div className="flex flex-col gap-3 flex-1">
          <button 
            onClick={onNewProject}
            className="flex items-center gap-4 bg-[#1e4f78] hover:bg-[#265e8a] p-4 rounded-lg text-left transition-colors text-white h-[78px] shrink-0 group"
          >
            <FilePlus size={32} className="shrink-0 opacity-90 group-hover:opacity-100" />
            <div>
              <div className="font-bold text-lg leading-tight mb-0.5">New Project</div>
              <div className="text-[#7aaac8] text-xs">Start a fresh wind analysis</div>
            </div>
          </button>
          
          <button 
            onClick={onOpenProject}
            className="flex items-center gap-4 bg-[#17445e] hover:bg-[#1e5470] p-4 rounded-lg text-left transition-colors text-white h-[78px] shrink-0 group"
          >
            <FolderOpen size={32} className="shrink-0 opacity-90 group-hover:opacity-100" />
            <div>
              <div className="font-bold text-lg leading-tight mb-0.5">Open Project</div>
              <div className="text-[#7aaac8] text-xs">Load a saved .proj file</div>
            </div>
          </button>

          <button disabled className="flex items-center gap-4 bg-[#243d52] p-4 rounded-lg text-left text-white/50 h-[78px] shrink-0 cursor-not-allowed">
            <Zap size={32} className="shrink-0" />
            <div>
              <div className="font-bold text-lg leading-tight mb-0.5">Quick Calc</div>
              <div className="text-[#7aaac8]/50 text-xs">Coming soon — rapid one-off calcs</div>
            </div>
          </button>
        </div>
        
        <div className="text-[#4a6e8a] text-sm mt-8">v0.2 — Beta</div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 p-10 flex flex-col min-w-0 overflow-y-auto">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-[#1a3a5c] text-2xl font-bold font-['Segoe_UI']">Recent Projects</h2>
          <button className="flex items-center gap-2 px-3 py-1.5 rounded text-[#c62828] border-2 border-[#c62828] hover:bg-[#ffebee] text-sm font-bold transition-colors">
            <Trash2 size={16} /> Clear List
          </button>
        </div>
        <div className="text-[#888] text-[13px] mb-4">Double-click a project to open it instantly</div>
        
        <div className="flex-1 border-2 border-[#c0cfe0] rounded-lg bg-white overflow-hidden shadow-sm">
          {recent.length === 0 ? (
            <div className="p-4 text-[#aaaaaa]">No recent projects yet</div>
          ) : (
            <div className="flex flex-col h-full overflow-y-auto">
              {recent.map((p, i) => (
                <button 
                  key={i} 
                  onClick={onOpenProject}
                  className="w-full text-left p-4 border-b border-[#eef2f8] hover:bg-[#eaf4ff] focus:bg-[#dbeeff] focus:border-l-4 focus:border-l-[#1a3a5c] outline-none group"
                >
                  <div className="text-[#1a3a5c] font-medium text-[15px] mb-1">📋 {p.name}</div>
                  <div className="text-[#666] text-[13px] ml-6">{p.path} · {p.date}</div>
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="mt-4 flex justify-end">
          <button 
            onClick={onOpenProject}
            className="flex items-center gap-2 bg-[#1a3a5c] hover:bg-[#2e5f8a] text-white px-5 py-2 rounded font-bold transition-colors"
          >
            <FolderOpen size={16} /> Open Selected
          </button>
        </div>
      </div>
    </div>
  );
}

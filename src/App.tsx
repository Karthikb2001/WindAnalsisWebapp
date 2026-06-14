import React, { useState, useRef } from 'react';
import { Home, FileText, Building2, Wind, Layers, Activity, Maximize2, FileOutput, Save, FolderOpen, Menu, X } from 'lucide-react';
import { AppProvider, useAppContext } from './AppContext';
import { HomePage } from './components/HomePage';
import { ProjectInfoTab } from './components/tabs/ProjectInfoTab';
import { BuildingInfoTab } from './components/tabs/BuildingInfoTab';
import { WindInputsTab } from './components/tabs/WindInputsTab';
import { StoryDataTab } from './components/tabs/StoryDataTab';
import { VelocityPressuresTab } from './components/tabs/VelocityPressuresTab';
import { PressureCoefficientsTab } from './components/tabs/PressureCoefficientsTab';
import { WindPressuresTab } from './components/tabs/WindPressuresTab';
import { ExportPDFTab } from './components/tabs/ExportPDFTab';

const TABS = [
  { id: 'project', label: 'Project Info', icon: FileText },
  { id: 'building', label: 'Building Data', icon: Building2 },
  { id: 'wind', label: 'Wind Inputs', icon: Wind },
  { id: 'stories', label: 'Story Data', icon: Layers },
  { id: 'velocity', label: 'Velocity Pressures', icon: Activity },
  { id: 'cp', label: 'Pressure Coefficients', icon: Maximize2 },
  { id: 'pressures', label: 'Wind Pressures', icon: Wind },
  { id: 'export', label: 'Export PDF', icon: FileOutput },
];

function MainLayout() {
  const [currentView, setCurrentView] = useState<'home' | 'project'>('home');
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { state, resetState, loadState } = useAppContext();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNewProject = () => {
    resetState();
    setCurrentView('project');
    setActiveTab(TABS[0].id);
  };

  const handleSaveProject = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", (state.project.project_name || "wind_analysis") + ".proj");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleOpenProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        loadState(json);
        setCurrentView('project');
        setActiveTab(TABS[0].id);
      } catch (err) {
        alert("Invalid project file.");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerOpenProject = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'project': return <ProjectInfoTab nextTab={() => setActiveTab('building')} />;
      case 'building': return <BuildingInfoTab nextTab={() => setActiveTab('wind')} />;
      case 'wind': return <WindInputsTab nextTab={() => setActiveTab('stories')} />;
      case 'stories': return <StoryDataTab />;
      case 'velocity': return <VelocityPressuresTab />;
      case 'cp': return <PressureCoefficientsTab />;
      case 'pressures': return <WindPressuresTab />;
      case 'export': return <ExportPDFTab />;
      default: return null;
    }
  };

  if (currentView === 'home') {
    return (
      <>
        <HomePage onNewProject={handleNewProject} onOpenProject={triggerOpenProject} />
        <input 
           type="file" 
           accept=".proj,.json" 
           ref={fileInputRef} 
           onChange={handleOpenProject} 
           style={{display: 'none'}} 
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex flex-col">
      <header className="bg-[#1a3a5c] h-14 flex items-center px-4 justify-between shrink-0 box-border z-20">
        <div className="flex items-center gap-4">
          <button 
            className="md:hidden text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <button 
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white border border-white/30 text-sm font-bold transition-colors"
          >
            <Home size={16} /> Home
          </button>
          <button 
            onClick={triggerOpenProject}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white border border-white/30 text-sm font-bold transition-colors ml-2"
          >
            <FolderOpen size={16} /> Open
          </button>
          <input 
             type="file" 
             accept=".proj,.json" 
             ref={fileInputRef} 
             onChange={handleOpenProject} 
             style={{display: 'none'}} 
          />
          <div className="h-7 w-px bg-white/20 hidden md:block"></div>
          <h1 className="text-white font-bold text-lg hidden md:block">🌬️ Wind Analysis App | ASCE 7-16 Chapter 27</h1>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleSaveProject}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-[#81c784] border border-white/30 text-sm font-bold transition-colors">
            <Save size={16} /> Save Project
          </button>
          <span className="text-[#aac4e0] text-xs hidden sm:block ml-2">v0.1 — Beta</span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={`
          fixed md:relative top-14 md:top-0 left-0 h-[calc(100vh-3.5rem)] md:h-auto 
          w-64 bg-[#e4ecf5] border-r-2 border-[#b8cfe0] flex flex-col shrink-0 transition-transform z-10
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="p-4 border-b-2 border-[#b8cfe0]">
            <h2 className="text-[#1a3a5c] font-bold truncate">📋 {state.project.project_name || 'Untitled Project'}</h2>
          </div>
          
          <nav className="flex-1 overflow-y-auto py-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold transition-colors ${
                    isActive 
                      ? 'bg-[#1a3a5c] text-white' 
                      : 'text-[#1a3a5c] hover:bg-[#d0dce8]'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-white' : 'text-[#1a3a5c]'} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden relative min-w-0">
          <div className="flex-1 overflow-y-auto">
            {renderTabContent()}
          </div>
        </main>
      </div>

      <footer className="h-7 bg-[#1a3a5c] flex items-center px-4 justify-between shrink-0 text-[#aac4e0] text-xs">
        <div>Project open | {state.project.project_name || 'Untitled Project'}</div>
        <div>Complete tabs top to bottom, then Calculate</div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

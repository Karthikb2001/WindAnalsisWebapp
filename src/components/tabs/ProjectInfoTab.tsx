import React, { useState } from 'react';
import { useAppContext } from '../../AppContext';

export function ProjectInfoTab({ nextTab }: { nextTab: () => void }) {
  const { state, updateState } = useAppContext();
  const [local, setLocal] = useState(state.project);
  const [saved, setSaved] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setLocal(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSaved(false);
  };

  const handleSave = () => {
    updateState('project', local);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    // Optionally automatically go to next tab
    // nextTab();
  };

  return (
    <div className="p-8 max-w-4xl mx-auto pb-16">
      <h2 className="text-[#1a3a5c] text-2xl font-bold mb-2">Project Information</h2>
      <p className="text-[#777] text-[13.5px] mb-6">Fill in project details before moving to Building Data tab.</p>

      <section className="mb-6">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">1 · Project Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px] font-medium">Project Name</span>
            <input type="text" name="project_name" value={local.project_name} onChange={handleChange} placeholder="e.g. Name of Project" className="border border-[#c0cfe0] rounded px-3 py-1.5 bg-white focus:border-[#1a3a5c] outline-none" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px] font-medium">Project Number</span>
            <input type="text" name="project_number" value={local.project_number} onChange={handleChange} placeholder="e.g. XXX-XXXX-XXX" className="border border-[#c0cfe0] rounded px-3 py-1.5 bg-white focus:border-[#1a3a5c] outline-none" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px] font-medium">Location (City, State)</span>
            <input type="text" name="location" value={local.location} onChange={handleChange} placeholder="City, State" className="border border-[#c0cfe0] rounded px-3 py-1.5 bg-white focus:border-[#1a3a5c] outline-none" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px] font-medium">Date</span>
            <input type="text" name="date" value={local.date} onChange={handleChange} placeholder="MM/DD/YYYY" className="border border-[#c0cfe0] rounded px-3 py-1.5 bg-white focus:border-[#1a3a5c] outline-none" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px] font-medium">By (Engineer)</span>
            <input type="text" name="engineer" value={local.engineer} onChange={handleChange} placeholder="Engineer name" className="border border-[#c0cfe0] rounded px-3 py-1.5 bg-white focus:border-[#1a3a5c] outline-none" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px] font-medium">Check (Reviewer)</span>
            <input type="text" name="check" value={local.check} onChange={handleChange} placeholder="Checker name" className="border border-[#c0cfe0] rounded px-3 py-1.5 bg-white focus:border-[#1a3a5c] outline-none" />
          </label>
        </div>
      </section>

      <section className="mb-6">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">2 · Project Notes (optional)</h3>
        <textarea 
          name="notes"
          value={local.notes}
          onChange={handleChange}
          placeholder="Any special conditions, assumptions, or notes about this project..."
          className="w-full h-24 border border-[#c0cfe0] rounded p-2 bg-white focus:border-[#1a3a5c] outline-none resize-y"
        ></textarea>
      </section>

      <div className="flex items-center gap-4 mt-8">
        <button 
          onClick={handleSave}
          className="bg-[#1a3a5c] hover:bg-[#2e5f8a] text-white font-bold py-2.5 px-6 rounded transition-colors"
        >
          Save Project Info →
        </button>
        {saved && (
          <div className="bg-[#e8f5e9] border border-[#2e7d32] text-[#1b5e20] px-4 py-2 rounded font-bold text-sm">
            ✅ Project Info saved! Move to Next Tab → {local.project_name || '(unnamed)'}
          </div>
        )}
      </div>
    </div>
  );
}

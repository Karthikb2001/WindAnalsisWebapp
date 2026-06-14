import React, { useState } from 'react';
import { useAppContext } from '../../AppContext';

export function StoryDataTab() {
  const { state, updateState } = useAppContext();
  const [local, setLocal] = useState(state.stories || []);
  
  const [editing, setEditing] = useState<number | null>(null);
  const [temp, setTemp] = useState({ name: '', hi: 0, story_ht: 0, esubr_x: 0, esubr_y: 0 });

  const isFlex = state.wind.flex_mode !== 'rigid';

  const addLevel = () => {
    setLocal([...local, { name: 'Level ' + (local.length + 1), hi: 0, story_ht: 0, esubr_x: 0, esubr_y: 0 }]);
  };

  const handleUpdate = (idx: number, field: string, val: string) => {
    const next = [...local];
    next[idx] = { ...next[idx], [field]: field === 'name' ? val : parseFloat(val) || 0 };
    setLocal(next);
  };

  const deleteLevel = (idx: number) => {
    let next = [...local];
    next.splice(idx, 1);
    setLocal(next);
  };

  const moveUp = (idx: number) => {
    if (idx === 0) return;
    let next = [...local];
    const el = next.splice(idx, 1)[0];
    next.splice(idx - 1, 0, el);
    setLocal(next);
  };

  const moveDown = (idx: number) => {
    if (idx === local.length - 1) return;
    let next = [...local];
    const el = next.splice(idx, 1)[0];
    next.splice(idx + 1, 0, el);
    setLocal(next);
  };

  const handleSave = () => {
    updateState('stories', local);
  };

  const sumHi = local.reduce((a, b) => a + b.hi, 0);
  const maxHi = local.reduce((a, b) => Math.max(a, b.hi), 0);

  return (
    <div className="p-8 max-w-5xl mx-auto pb-16">
      <h2 className="text-[#1a3a5c] text-2xl font-bold mb-2">Story Data</h2>
      <p className="text-[#777] text-[13.5px] mb-6">Enter building level heights.</p>

      <div className="flex gap-4 mb-4">
        <button onClick={addLevel} className="bg-[#1a3a5c] hover:bg-[#2e5f8a] text-white px-4 py-2 rounded font-bold text-sm">➕ Add Level</button>
      </div>

      <div className="border border-[#c0cfe0] rounded bg-white overflow-hidden mb-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#1a3a5c] text-white">
              <th className="p-3 text-sm font-bold">Level Name</th>
              <th className="p-3 text-sm font-bold">hi (ft) - Height above base</th>
              <th className="p-3 text-sm font-bold">Story Ht (ft)</th>
              {isFlex && (
                <>
                  <th className="p-3 text-sm font-bold">EsubR - X (ft²)</th>
                  <th className="p-3 text-sm font-bold">EsubR - Y (ft²)</th>
                </>
              )}
              <th className="p-3 text-sm font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {local.length === 0 && (
              <tr><td colSpan={6} className="p-4 text-center text-gray-500">No levels added yet.</td></tr>
            )}
            {local.map((lvl, i) => (
              <tr key={i} className="border-b border-gray-200 hover:bg-[#f0f6ff]">
                <td className="p-2"><input value={lvl.name} onChange={(e) => handleUpdate(i, 'name', e.target.value)} className="border rounded px-2 py-1 w-full" /></td>
                <td className="p-2"><input type="number" value={lvl.hi || ''} onChange={(e) => handleUpdate(i, 'hi', e.target.value)} className="border rounded px-2 py-1 w-full" /></td>
                <td className="p-2"><input type="number" value={lvl.story_ht || ''} onChange={(e) => handleUpdate(i, 'story_ht', e.target.value)} className="border rounded px-2 py-1 w-full" /></td>
                {isFlex && (
                  <>
                    <td className="p-2"><input type="number" value={lvl.esubr_x || ''} onChange={(e) => handleUpdate(i, 'esubr_x', e.target.value)} className="border rounded px-2 py-1 w-full" /></td>
                    <td className="p-2"><input type="number" value={lvl.esubr_y || ''} onChange={(e) => handleUpdate(i, 'esubr_y', e.target.value)} className="border rounded px-2 py-1 w-full" /></td>
                  </>
                )}
                <td className="p-2 text-right">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => moveUp(i)} className="p-1 hover:bg-gray-200 rounded">↑</button>
                    <button onClick={() => moveDown(i)} className="p-1 hover:bg-gray-200 rounded">↓</button>
                    <button onClick={() => deleteLevel(i)} className="p-1 hover:bg-red-100 text-red-600 rounded">✖</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-[#e8f0f8] border border-[#c0cfe0] p-4 rounded flex gap-8 mb-6 text-[#1a3a5c] font-bold text-sm">
        <div>Levels: {local.length}</div>
        <div>Building Height: {maxHi.toFixed(1)} ft</div>
        <div>Σ hi: {sumHi.toFixed(1)} ft</div>
      </div>

      <button onClick={handleSave} className="bg-[#1a3a5c] hover:bg-[#2e5f8a] text-white font-bold py-2.5 px-6 rounded transition-colors mt-2">
        Save Story Data →
      </button>
    </div>
  );
}

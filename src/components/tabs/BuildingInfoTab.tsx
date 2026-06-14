import React, { useState } from 'react';
import { useAppContext } from '../../AppContext';

export function BuildingInfoTab({ nextTab }: { nextTab: () => void }) {
  const { state, updateState } = useAppContext();
  const [local, setLocal] = useState(state.building);
  const [encMode, setEncMode] = useState<'manual' | 'calc'>('manual');
  
  // calculation state
  const [walls, setWalls] = useState<Record<string, {ag: string, ao: string}>>({
    'Windward Wall': {ag: '', ao: ''},
    'Leeward Wall': {ag: '', ao: ''},
    'Side Wall 1': {ag: '', ao: ''},
    'Side Wall 2': {ag: '', ao: ''},
    'Roof': {ag: '', ao: ''},
  });
  const [calcResult, setCalcResult] = useState<{msg: string, classification: string, gcpi: number, ok: boolean} | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setLocal(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleManualEncChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cls = e.target.value;
    let gcpi = 0.18;
    if (cls.includes('Partially')) gcpi = 0.55;
    if (cls.includes('Open')) gcpi = 0.00;
    
    setLocal(prev => ({
      ...prev,
      enclosure: { classification: cls, GCpi: gcpi }
    }));
  };

  const calculateEnclosure = () => {
    // simplified logic from python
    let totalAg = 0;
    const agMap: Record<string, number> = {};
    const aoMap: Record<string, number> = {};
    
    for (const [w, v] of Object.entries(walls)) {
      const ag = parseFloat(v.ag) || 0;
      const ao = parseFloat(v.ao) || 0;
      agMap[w] = ag;
      aoMap[w] = ao;
      totalAg += ag;
    }
    
    if (totalAg === 0) {
      setCalcResult({msg: "⚠️ Please enter Gross Wall Areas (Ag) before calculating.", classification: "Enclosed Building", gcpi: 0.18, ok: false});
      return;
    }

    const wallsList = Object.keys(walls);
    let isOpen = true;
    for (const w of wallsList) {
      if (agMap[w] > 0) {
        if (aoMap[w] < 0.8 * agMap[w]) isOpen = false;
      }
    }

    if (isOpen) {
      setCalcResult({
        msg: "✅ OPEN BUILDING\nAll walls are ≥ 80% open.\nGCpi = 0.00",
        classification: "Open Building", gcpi: 0.00, ok: true
      });
      return;
    }

    let dominant = wallsList[0];
    let aoDom = aoMap[dominant];
    for (const w of wallsList) {
      if (aoMap[w] > aoDom) {
        dominant = w;
        aoDom = aoMap[w];
      }
    }
    
    const agDom = agMap[dominant];
    let aoOthers = 0;
    let agOthers = 0;
    for (const w of wallsList) {
      if (w !== dominant) {
        aoOthers += aoMap[w];
        agOthers += agMap[w];
      }
    }

    const cond1 = aoDom > 1.10 * aoOthers;
    const cond2 = aoDom > 4.0 || (agDom > 0 && aoDom > 0.01 * agDom);
    const cond3 = agOthers > 0 && aoOthers <= 0.20 * agOthers;

    if (cond1 && cond2 && cond3) {
      setCalcResult({
        msg: `⚠️ PARTIALLY ENCLOSED BUILDING\nDominant Wall: ${dominant}\nGCpi = ±0.55\nReference: ASCE 7-16 § 26.12.1`,
        classification: "Partially Enclosed Building", gcpi: 0.55, ok: true
      });
    } else {
      setCalcResult({
        msg: `🏢 ENCLOSED BUILDING\nDoes not meet criteria for Open or Partially Enclosed.\nGCpi = ±0.18\nReference: ASCE 7-16 § 26.12.1`,
        classification: "Enclosed Building", gcpi: 0.18, ok: true
      });
    }
  };

  const handleSave = () => {
    let enc = local.enclosure;
    if (encMode === 'calc' && calcResult && calcResult.ok) {
      enc = { classification: calcResult.classification, GCpi: calcResult.gcpi };
    }
    updateState('building', { ...local, enclosure: enc });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto pb-16">
      <h2 className="text-[#1a3a5c] text-2xl font-bold mb-2">Building Data</h2>
      <p className="text-[#777] text-[13.5px] mb-6">Fill in all fields before moving to Wind Inputs tab.</p>

      <section className="mb-8">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">2 · Building Geometry</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px]">Building Length (L) [ft]</span>
            <input type="text" name="length" value={local.length} onChange={handleChange} className="border border-[#c0cfe0] rounded px-3 py-1.5 w-32" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px]">Building Width (B) [ft]</span>
            <input type="text" name="width" value={local.width} onChange={handleChange} className="border border-[#c0cfe0] rounded px-3 py-1.5 w-32" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px]">Mean Roof Height (h) [ft]</span>
            <input type="text" name="height" value={local.height} onChange={handleChange} className="border border-[#c0cfe0] rounded px-3 py-1.5 w-40" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px]">Eave Height [ft]</span>
            <input type="text" name="eave_height" value={local.eave_height} onChange={handleChange} className="border border-[#c0cfe0] rounded px-3 py-1.5 w-40" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px]">Roof Type</span>
            <select name="roof_type" value={local.roof_type} onChange={handleChange} className="border border-[#c0cfe0] rounded px-3 py-1.5 w-60">
              <option>Flat Roof (θ ≤ 5°)</option>
              <option>Gable Roof</option>
              <option>Hip Roof</option>
              <option>Monoslope Roof</option>
              <option>Mansard Roof</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px]">Roof Pitch (θ) [deg]</span>
            <input type="text" name="roof_pitch" value={local.roof_pitch} onChange={handleChange} placeholder="e.g. 18.4" className="border border-[#c0cfe0] rounded px-3 py-1.5 w-40" />
          </label>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">3 · Building Classification</h3>
        <div className="grid grid-cols-1 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px]">Risk Category</span>
            <select name="risk_category" value={local.risk_category} onChange={handleChange} className="border border-[#c0cfe0] rounded px-3 py-1.5 max-w-lg">
              <option>Risk Category I  —  Low hazard (agriculture, minor storage)</option>
              <option>Risk Category II  —  Standard (residential, commercial)</option>
              <option>Risk Category III  —  Substantial hazard (schools, hospitals {"<"} 50 occ.)</option>
              <option>Risk Category IV  —  Essential facilities (hospitals, emergency)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#333] text-[14px]">Building Use / Occupancy</span>
            <input type="text" name="building_use" value={local.building_use} onChange={handleChange} className="border border-[#c0cfe0] rounded px-3 py-1.5 max-w-sm" />
          </label>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">3b · Enclosure Classification (ASCE 7-16 § 26.12)</h3>
        <div className="flex gap-4 mb-4">
          <button onClick={() => setEncMode('manual')} className={`px-4 py-2 rounded font-medium border-2 ${encMode === 'manual' ? 'border-[#1a3a5c] bg-[#1a3a5c] text-white' : 'border-[#1a3a5c] text-[#1a3a5c] bg-white'}`}>
            ✏️ Select Manually
          </button>
          <button onClick={() => setEncMode('calc')} className={`px-4 py-2 rounded font-medium border-2 ${encMode === 'calc' ? 'border-[#1a3a5c] bg-[#1a3a5c] text-white' : 'border-[#1a3a5c] text-[#1a3a5c] bg-white'}`}>
            🔢 Calculate from Openings
          </button>
        </div>

        {encMode === 'manual' && (
          <div className="flex flex-col gap-4">
            <select value={local.enclosure.classification} onChange={handleManualEncChange} className="border border-[#c0cfe0] rounded px-3 py-1.5 w-64">
              <option>Enclosed Building</option>
              <option>Partially Enclosed Building</option>
              <option>Open Building</option>
            </select>
            <div className="bg-[#e8f0f8] border-l-4 border-[#1a3a5c] p-3 text-sm text-[#2a4a6a]">
              GCpi will be set automatically: Enclosed → ±0.18 | Partially Enclosed → ±0.55 | Open → 0.00
            </div>
          </div>
        )}

        {encMode === 'calc' && (
          <div className="flex flex-col gap-4">
            <div className="bg-[#e8f0f8] border-l-4 border-[#1a3a5c] p-3 text-sm text-[#2a4a6a]">
              Enter wall gross areas and opening areas for each face. The app will determine if one wall is 'dominant' and classify accordingly.
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="pb-2 text-[#1a3a5c]">Wall Face</th>
                  <th className="pb-2 text-[#1a3a5c]">Gross Wall Area (Ag, ft²)</th>
                  <th className="pb-2 text-[#1a3a5c]">Total Opening Area (Ao, ft²)</th>
                </tr>
              </thead>
              <tbody>
                {['Windward Wall', 'Leeward Wall', 'Side Wall 1', 'Side Wall 2', 'Roof'].map(w => (
                  <tr key={w}>
                    <td className="py-2">{w}</td>
                    <td className="py-2"><input type="text" value={walls[w].ag} onChange={e => setWalls({...walls, [w]: {...walls[w], ag: e.target.value}})} className="border rounded px-2 w-32 py-1" /></td>
                    <td className="py-2"><input type="text" value={walls[w].ao} onChange={e => setWalls({...walls, [w]: {...walls[w], ao: e.target.value}})} className="border rounded px-2 w-32 py-1" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={calculateEnclosure} className="bg-[#2e7d32] hover:bg-[#388e3c] text-white py-2 px-4 rounded w-64 font-bold">
              🔍 Calculate Enclosure
            </button>
            {calcResult && (
              <div className={`p-4 rounded border-2 border-l-4 whitespace-pre-line text-sm ${calcResult.ok ? 'bg-[#e3f2fd] border-[#1565c0]' : 'bg-[#fff3e0] border-[#bf360c]'}`}>
                {calcResult.msg}
              </div>
            )}
          </div>
        )}
      </section>

      <button onClick={handleSave} className="bg-[#1a3a5c] hover:bg-[#2e5f8a] text-white font-bold py-2.5 px-6 rounded transition-colors mt-4">
        Save Building Info →
      </button>
    </div>
  );
}

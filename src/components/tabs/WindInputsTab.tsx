import React, { useState } from 'react';
import { useAppContext } from '../../AppContext';

export function WindInputsTab({ nextTab }: { nextTab: () => void }) {
  const { state, updateState } = useAppContext();
  const [local, setLocal] = useState(state.wind);
  
  const [kztInputs, setKztInputs] = useState(
    ['North', 'South', 'East', 'West'].reduce((acc, d) => ({
      ...acc, [d]: { k1: '0', k2: '0.333', k3: '1.0' }
    }), {} as any)
  );
  
  const [elev, setElev] = useState('');

  const handleWindChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocal(prev => ({ ...prev, [e.target.name]: parseFloat(e.target.value) || 0 }));
  };

  const handleExposueChange = (dir: string, val: string) => {
    setLocal(prev => ({ ...prev, exposure: { ...prev.exposure, [dir]: val } }));
  };

  const handleKztChange = (dir: string, field: string, val: string) => {
    const next = { ...kztInputs, [dir]: { ...kztInputs[dir], [field]: val } };
    setKztInputs(next);
    const k1 = parseFloat(next[dir].k1) || 0;
    const k2 = parseFloat(next[dir].k2) || 0;
    const k3 = parseFloat(next[dir].k3) || 0;
    const kzt = Math.pow((1 + k1 * k2 * k3), 2);
    setLocal(prev => ({ ...prev, Kzt: { ...prev.Kzt, [dir]: Number(kzt.toFixed(4)) } }));
  };

  const handleElevChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setElev(val);
    const z = parseFloat(val) || 0;
    let ke = 0.6924 * Math.sqrt(1 - 0.000119 * z);
    ke = Math.max(ke, 0.61);
    setLocal(prev => ({ ...prev, Ke: Number(ke.toFixed(4)) }));
  };

  const setFlexMode = (mode: string) => {
    setLocal(prev => ({
      ...prev,
      flex_mode: mode,
      G: mode === 'rigid' ? 0.85 : prev.G
    }));
  };

  const handleSave = () => {
    updateState('wind', local);
  };

  const dirs = ['North', 'South', 'East', 'West'];

  return (
    <div className="p-8 max-w-4xl mx-auto pb-16">
      <h2 className="text-[#1a3a5c] text-2xl font-bold mb-2">General Wind Parameters</h2>
      <p className="text-[#777] text-[13.5px] mb-6">ASCE 7-16 Chapter 26 — Enter all parameters before running calculations.</p>

      <section className="mb-8">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">1 · Basic Wind Speed & Directionality</h3>
        <div className="bg-[#e8f0f8] border-l-4 border-[#1a3a5c] p-3 text-sm text-[#2a4a6a] mb-4">
          Get V from asce7hazardtool.online. Kd = 0.85 for most buildings (MWFRS).
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <span className="w-48 text-[#333]">Basic Wind Speed (V)</span>
            <input type="number" name="V" value={local.V || ''} onChange={handleWindChange} className="border border-[#c0cfe0] rounded px-3 py-1 w-24" /> mph
          </div>
          <div className="flex items-center gap-4">
            <span className="w-48 text-[#333]">Wind Directionality (Kd)</span>
            <input type="number" name="Kd" value={local.Kd} onChange={handleWindChange} className="border border-[#c0cfe0] rounded px-3 py-1 w-24" />
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">2 · Exposure Category per Direction</h3>
        <div className="grid grid-cols-4 gap-4 max-w-2xl">
          {dirs.map(d => (
            <div key={d} className="flex flex-col gap-2">
              <span className="font-bold text-[#1a3a5c] text-center">{d}</span>
              <select 
                value={local.exposure[d]} 
                onChange={(e) => handleExposueChange(d, e.target.value)}
                className="border border-[#c0cfe0] rounded px-2 py-1 text-sm"
              >
                <option value="B">Exposure B</option>
                <option value="C">Exposure C</option>
                <option value="D">Exposure D</option>
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">3 · Topographic Factor Kzt</h3>
        <table className="w-full max-w-2xl text-left border-collapse">
          <thead>
            <tr>
              <th className="pb-2 text-[#1a3a5c]">Direction</th>
              <th className="pb-2 text-[#1a3a5c]">K1</th>
              <th className="pb-2 text-[#1a3a5c]">K2</th>
              <th className="pb-2 text-[#1a3a5c]">K3</th>
              <th className="pb-2 text-[#1a3a5c]">Kzt (calc)</th>
            </tr>
          </thead>
          <tbody>
            {dirs.map(d => (
              <tr key={d}>
                <td className="py-2 text-[#1a3a5c] font-medium">{d}</td>
                <td className="py-2"><input type="text" value={kztInputs[d].k1} onChange={(e) => handleKztChange(d, 'k1', e.target.value)} className="border rounded px-2 w-16 py-1" /></td>
                <td className="py-2"><input type="text" value={kztInputs[d].k2} onChange={(e) => handleKztChange(d, 'k2', e.target.value)} className="border rounded px-2 w-16 py-1" /></td>
                <td className="py-2"><input type="text" value={kztInputs[d].k3} onChange={(e) => handleKztChange(d, 'k3', e.target.value)} className="border rounded px-2 w-16 py-1" /></td>
                <td className="py-2"><div className="bg-[#f0f4f8] px-2 py-1 rounded w-16 border border-[#c0cfe0] text-center">{local.Kzt[d] || 1.0}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mb-8">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">4 · Ground Elevation Factor</h3>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <span className="w-48 text-[#333]">Site Elevation (ft)</span>
            <input type="text" value={elev} onChange={handleElevChange} className="border border-[#c0cfe0] rounded px-3 py-1 w-24" />
          </div>
          <div className="flex items-center gap-4">
            <span className="w-48 text-[#333]">Ke Factor</span>
            <input type="number" name="Ke" value={local.Ke} onChange={handleWindChange} className="border border-[#c0cfe0] rounded px-3 py-1 w-24" />
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">5 · Building Flexibility & Gust Factor</h3>
        <div className="flex gap-4 mb-4">
          <button onClick={() => setFlexMode('rigid')} className={`px-4 py-2 rounded font-medium border-2 ${local.flex_mode === 'rigid' ? 'border-[#1a3a5c] bg-[#1a3a5c] text-white' : 'border-[#1a3a5c] text-[#1a3a5c] bg-white'}`}>
            ✅ Assume RIGID (G=0.85)
          </button>
          <button onClick={() => setFlexMode('calc')} className={`px-4 py-2 rounded font-medium border-2 ${local.flex_mode === 'calc' ? 'border-[#1a3a5c] bg-[#1a3a5c] text-white' : 'border-[#1a3a5c] text-[#1a3a5c] bg-white'}`}>
            ✏️ Custom G
          </button>
        </div>
        
        {local.flex_mode === 'rigid' ? (
          <div className="bg-[#e3f2fd] border-2 border-[#1565c0] text-[#0d3c6e] p-3 rounded font-bold mb-4 w-max">
            🏢 Rigid Building selected. Gust Factor G = 0.85
          </div>
        ) : (
          <div className="flex items-center gap-4 mb-4">
            <span className="text-[#333]">Enter G:</span>
            <input type="number" name="G" value={local.G} onChange={handleWindChange} className="border border-[#c0cfe0] rounded px-3 py-1 w-24" />
          </div>
        )}
      </section>

      <button onClick={handleSave} className="bg-[#1a3a5c] hover:bg-[#2e5f8a] text-white font-bold py-2.5 px-6 rounded transition-colors mt-4">
        Save Wind Inputs →
      </button>
    </div>
  );
}

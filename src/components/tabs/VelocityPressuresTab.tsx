import React, { useState } from 'react';
import { useAppContext } from '../../AppContext';
import { calcKz, calcQz } from '../../lib/calculations';

export function VelocityPressuresTab() {
  const { state, updateState } = useAppContext();
  const [error, setError] = useState('');

  const runCalculation = () => {
    if (!state.wind.V || state.stories.length === 0) {
      setError("Please ensure Wind Speed (V) and Story Levels are set.");
      return;
    }
    setError('');

    const h = parseFloat(state.building.height) || 0;
    const { V, Kd, Ke, exposure, Kzt } = state.wind;
    const dirs = ['North', 'South', 'East', 'West'];

    const qh_values: Record<string, number> = {};
    const kh_values: Record<string, number> = {};

    dirs.forEach(d => {
      const e = exposure[d] || 'C';
      const kzt = Kzt[d] || 1.0;
      const kh = calcKz(h, e);
      qh_values[d] = calcQz(kh, kzt, Ke, Kd, V);
      kh_values[d] = kh;
    });

    const heights = Array.from(new Set([0, ...state.stories.map(s => s.hi)])).sort((a,b) => a - b);
    const qz_results: Record<number, any> = {};

    heights.forEach(z => {
      qz_results[z] = {};
      dirs.forEach(d => {
        const e = exposure[d] || 'C';
        const kzt = Kzt[d] || 1.0;
        const kz = calcKz(z, e);
        qz_results[z][d] = { kz, qz: calcQz(kz, kzt, Ke, Kd, V) };
      });
    });

    updateState('velocity', { qh_values, qz_results, calculated: true });
  };

  const res = state.velocity;
  const dirs = ['North', 'South', 'East', 'West'];
  const heights = res.calculated ? Object.keys(res.qz_results).map(Number).sort((a,b)=>a-b) : [];

  return (
    <div className="p-8 max-w-5xl mx-auto pb-16">
      <h2 className="text-[#1a3a5c] text-2xl font-bold mb-2">Velocity Pressures</h2>
      <p className="text-[#777] text-[13.5px] mb-6">qz = 0.00256 · Kz · Kzt · Ke · Kd · V² (psf)</p>

      <button onClick={runCalculation} className="bg-[#2e7d32] hover:bg-[#388e3c] text-white py-3 px-6 rounded-lg font-bold text-lg mb-6">
        🔢 Calculate Velocity Pressures
      </button>

      {error && <div className="bg-[#ffebee] border-2 border-[#c62828] p-3 rounded text-[#b71c1c] font-bold mb-6">❌ {error}</div>}

      {res.calculated && (
        <div className="flex flex-col gap-8">
          <section>
            <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">qh (at mean roof height h = {state.building.height} ft)</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {dirs.map(d => (
                <div key={d} className="bg-white border border-[#c0cfe0] rounded p-4">
                  <div className="font-bold text-[#1a3a5c]">{d} Wall</div>
                  <div className="text-sm text-[#555] mb-2">Exp {state.wind.exposure[d]} | Kzt = {state.wind.Kzt[d]}</div>
                  <div className="text-xl font-bold text-[#2e7d32]">qh = {res.qh_values[d].toFixed(3)} psf</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">Windward Wall Velocity Pressures qz at Each Story</h3>
            <div className="border border-[#c0cfe0] rounded bg-white overflow-x-auto">
              <table className="w-full text-center border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-[#1a3a5c] text-white text-sm">
                    <th className="p-3">Height (ft)</th>
                    {dirs.map(d => (
                      <React.Fragment key={d}>
                        <th className="p-3 bg-white/10">{d} Kz</th>
                        <th className="p-3 bg-white/20">{d} qz (psf)</th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {heights.map(z => (
                    <tr key={z} className="border-b border-gray-200 hover:bg-[#f0f6ff]">
                      <td className="p-2 font-bold text-[#1a3a5c]">{z.toFixed(2)}</td>
                      {dirs.map(d => (
                        <React.Fragment key={d}>
                          <td className="p-2 text-sm">{res.qz_results[z][d].kz.toFixed(4)}</td>
                          <td className="p-2 font-bold text-[#2e7d32]">{res.qz_results[z][d].qz.toFixed(3)}</td>
                        </React.Fragment>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

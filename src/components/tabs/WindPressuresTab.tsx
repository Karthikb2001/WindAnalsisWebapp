import React, { useState } from 'react';
import { useAppContext } from '../../AppContext';
import { calcWindPressure } from '../../lib/calculations';

export function WindPressuresTab() {
  const { state, updateState } = useAppContext();
  const [error, setError] = useState('');

  const calculatePressures = () => {
    if (!state.velocity.calculated || !state.cp.calculated) {
      setError("Please calculate Velocity Pressures and Pressure Coefficients first.");
      return;
    }
    setError('');

    const G = state.wind.G;
    const gcpi = state.cp.GCpi;
    const qh_vals = state.velocity.qh_values;
    const qz_vals = state.velocity.qz_results;
    
    const dirs = ['North', 'South', 'East', 'West'];
    const results: Record<string, any[]> = {};
    const roof_results: any[] = [];

    // Walls
    dirs.forEach(windDir => {
      const qh = qh_vals[windDir] || 0;
      const wall_cp = state.cp.wall_cp[windDir];
      const items: any[] = [];

      Object.keys(qz_vals).sort((a,b)=>Number(a)-Number(b)).forEach(z_str => {
        const z = Number(z_str);
        const qz = qz_vals[z][windDir].qz;

        const ww_pos = calcWindPressure(qz, G, wall_cp.windward, qh, gcpi, -1);
        const ww_neg = calcWindPressure(qz, G, wall_cp.windward, qh, gcpi, 1);
        
        const lw_pos = calcWindPressure(qh, G, wall_cp.leeward, qh, gcpi, -1);
        const lw_neg = calcWindPressure(qh, G, wall_cp.leeward, qh, gcpi, 1);

        const sw_pos = calcWindPressure(qh, G, wall_cp.side, qh, gcpi, -1);
        const sw_neg = calcWindPressure(qh, G, wall_cp.side, qh, gcpi, 1);

        items.push({
          z, qz, ww_pos, ww_neg, lw_pos, lw_neg, sw_pos, sw_neg
        });
      });
      results[windDir] = items;
    });

    // Roof
    dirs.forEach(windDir => {
      const qh = qh_vals[windDir] || 0;
      state.cp.roof_zones.forEach(zone => {
        const cp = zone.Cp[windDir];
        const p_pos = calcWindPressure(qh, G, cp, qh, gcpi, -1);
        const p_neg = calcWindPressure(qh, G, cp, qh, gcpi, 1);
        roof_results.push({
          windDir, zone: zone.description, cp, p_pos, p_neg
        });
      });
    });

    updateState('pressures', { results, roof_results, calculated: true });
  };

  const res = state.pressures;
  const dirs = ['North', 'South', 'East', 'West'];

  return (
    <div className="p-8 max-w-[1400px] mx-auto pb-16">
      <h2 className="text-[#1a3a5c] text-2xl font-bold mb-2">Wind Pressures (p)</h2>
      <p className="text-[#777] text-[13.5px] mb-6">p = q · G · Cp - qi · (GCpi) [psf]</p>

      <button onClick={calculatePressures} className="bg-[#2e7d32] hover:bg-[#388e3c] text-white py-3 px-6 rounded-lg font-bold text-lg mb-6 shadow-sm">
        🔢 Calculate Final Wind Pressures
      </button>

      {error && <div className="bg-[#ffebee] border-2 border-[#c62828] p-3 rounded text-[#b71c1c] font-bold mb-6">❌ {error}</div>}

      {res.calculated && (
        <div className="flex flex-col gap-10">
          
          <section>
            <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">1 · Wall Design Wind Pressures</h3>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {dirs.map(d => (
                <div key={d} className="bg-white border text-sm border-[#c0cfe0] rounded-lg shadow-sm overflow-hidden">
                  <div className="bg-[#e4ecf5] px-4 py-3 font-bold text-[#1a3a5c] border-b border-[#c0cfe0]">
                    {d} Wind Pressures (psf)
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-center border-collapse min-w-[500px]">
                      <thead>
                        <tr className="bg-[#f8fafc] text-[#555] text-[13px] border-b">
                          <th className="p-2 border-r" rowSpan={2}>z (ft)</th>
                          <th className="p-2 border-r" colSpan={2}>Windward</th>
                          <th className="p-2 border-r" colSpan={2}>Leeward</th>
                          <th className="p-2" colSpan={2}>Side Wall</th>
                        </tr>
                        <tr className="bg-[#f8fafc] text-[#555] text-[13px] border-b">
                          <th className="p-2 border-r bg-[#e8f5e9]/50">+GCpi</th>
                          <th className="p-2 border-r bg-[#ffebee]/50">-GCpi</th>
                          <th className="p-2 border-r bg-[#e8f5e9]/50">+GCpi</th>
                          <th className="p-2 border-r bg-[#ffebee]/50">-GCpi</th>
                          <th className="p-2 bg-[#e8f5e9]/50">+GCpi</th>
                          <th className="p-2 bg-[#ffebee]/50">-GCpi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {res.results[d].map(row => (
                          <tr key={row.z} className="border-b border-gray-100 hover:bg-[#f0f6ff]">
                            <td className="p-2 border-r font-bold text-[#333]">{row.z.toFixed(1)}</td>
                            <td className="p-2 border-r">{row.ww_pos.toFixed(2)}</td>
                            <td className="p-2 border-r text-[#b71c1c]">{row.ww_neg.toFixed(2)}</td>
                            <td className="p-2 border-r">{row.lw_pos.toFixed(2)}</td>
                            <td className="p-2 border-r text-[#b71c1c]">{row.lw_neg.toFixed(2)}</td>
                            <td className="p-2">{row.sw_pos.toFixed(2)}</td>
                            <td className="p-2 text-[#b71c1c]">{row.sw_neg.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">2 · Roof Design Wind Pressures</h3>
            <div className="bg-white border border-[#c0cfe0] rounded-lg shadow-sm overflow-hidden max-w-4xl">
              <table className="w-full text-center border-collapse text-sm">
                <thead>
                  <tr className="bg-[#e4ecf5] text-[#1a3a5c] border-b border-[#c0cfe0]">
                    <th className="p-3 border-r font-bold">Wind Direction</th>
                    <th className="p-3 border-r font-bold">Roof Zone</th>
                    <th className="p-3 border-r font-bold">Cp</th>
                    <th className="p-3 border-r font-bold">p (+GCpi)</th>
                    <th className="p-3 font-bold">p (-GCpi)</th>
                  </tr>
                </thead>
                <tbody>
                  {dirs.map((d, i) => {
                    const rowSpan = state.cp.roof_zones.length;
                    const items = res.roof_results.filter(x => x.windDir === d);
                    return items.map((r, j) => (
                      <tr key={d+j} className="border-b border-gray-100 hover:bg-[#f0f6ff]">
                        {j === 0 && <td className="p-2 border-r font-bold align-middle bg-white" rowSpan={rowSpan}>{d}</td>}
                        <td className="p-2 border-r">{r.zone}</td>
                        <td className="p-2 border-r">{r.cp.toFixed(3)}</td>
                        <td className="p-2 border-r font-bold">{r.p_pos.toFixed(2)}</td>
                        <td className="p-2 font-bold text-[#b71c1c]">{r.p_neg.toFixed(2)}</td>
                      </tr>
                    ));
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

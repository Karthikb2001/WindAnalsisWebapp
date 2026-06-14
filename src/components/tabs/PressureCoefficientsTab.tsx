import React, { useState } from 'react';
import { useAppContext } from '../../AppContext';
import { getLeewardCp, getRoofCp } from '../../lib/calculations';

export function PressureCoefficientsTab() {
  const { state, updateState } = useAppContext();
  
  const calculateCp = () => {
    const LStr = state.building.length;
    const BStr = state.building.width;
    const hStr = state.building.height;
    const thetaStr = state.building.roof_pitch;
    
    const L = parseFloat(LStr) || 0;
    const B = parseFloat(BStr) || 0;
    const h = parseFloat(hStr) || 0;
    const theta = parseFloat(thetaStr) || 0;

    const dirs = ['North', 'South', 'East', 'West'];
    const wall_cp: Record<string, any> = {};

    dirs.forEach(windDir => {
      let l_val = L;
      let b_val = B;
      if (windDir === 'East' || windDir === 'West') {
        l_val = B; // For East/West wind, L and B swap
        b_val = L;
      }
      
      const param_L_B = b_val === 0 ? 0 : l_val / b_val;
      const lwCp = getLeewardCp(l_val, b_val);

      wall_cp[windDir] = {
        windward: 0.8,
        leeward: lwCp,
        side: -0.7,
        L_val: l_val,
        B_val: b_val,
        L_B_ratio: param_L_B
      };
    });

    const roof_zones: any[] = [];
    dirs.forEach(windDir => {
      let l_val = L;
      if (windDir === 'East' || windDir === 'West') l_val = B;
      
      const zonesMap = getRoofCp(h, l_val, theta);
      for (const [desc, cp_val] of Object.entries(zonesMap)) {
        let entry = roof_zones.find(z => z.description === desc);
        if (!entry) {
          entry = { description: desc, Cp: {} };
          roof_zones.push(entry);
        }
        entry.Cp[windDir] = cp_val;
      }
    });

    updateState('cp', { GCpi: state.building.enclosure.GCpi, wall_cp, roof_zones, calculated: true });
  };

  const res = state.cp;
  const dirs = ['North', 'South', 'East', 'West'];

  return (
    <div className="p-8 max-w-5xl mx-auto pb-16">
      <h2 className="text-[#1a3a5c] text-2xl font-bold mb-2">Pressure Coefficients (Cp)</h2>
      <p className="text-[#777] text-[13.5px] mb-6">Calculates External Pressure Coefficients per ASCE 7-16 Figure 27.3-1.</p>

      <button onClick={calculateCp} className="bg-[#2e7d32] hover:bg-[#388e3c] text-white py-3 px-6 rounded-lg font-bold text-lg mb-6">
        🔢 Calculate Cp
      </button>

      {res.calculated && (
        <div className="flex flex-col gap-8">
          <section>
            <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">1 · Internal Pressure Coefficient (GCpi)</h3>
            <div className="bg-[#e8f0f8] border-l-4 border-[#1a3a5c] p-4 text-[#1a3a5c] font-bold text-lg inline-block rounded">
              GCpi = ± {res.GCpi.toFixed(2)}
            </div>
            <div className="text-sm text-[#666] mt-1 ml-2">Based on '{state.building.enclosure.classification}'</div>
          </section>

          <section>
            <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">2 · Wall External Pressure Coefficients (Cp)</h3>
            <div className="border border-[#c0cfe0] rounded bg-white overflow-x-auto">
              <table className="w-full text-center border-collapse">
                <thead>
                  <tr className="bg-[#1a3a5c] text-white text-sm">
                    <th className="p-3">Wind Direction</th>
                    <th className="p-3">L (ft)</th>
                    <th className="p-3">B (ft)</th>
                    <th className="p-3">L/B</th>
                    <th className="p-3">Windward Cp</th>
                    <th className="p-3">Leeward Cp</th>
                    <th className="p-3">Side Wall Cp</th>
                  </tr>
                </thead>
                <tbody>
                  {dirs.map(d => {
                    const c = res.wall_cp[d];
                    return (
                      <tr key={d} className="border-b border-gray-200">
                        <td className="p-3 font-bold text-[#1a3a5c]">{d}</td>
                        <td className="p-3">{c.L_val.toFixed(2)}</td>
                        <td className="p-3">{c.B_val.toFixed(2)}</td>
                        <td className="p-3 text-sm">{c.L_B_ratio.toFixed(3)}</td>
                        <td className="p-3 font-bold">{c.windward.toFixed(2)}</td>
                        <td className="p-3 font-bold text-[#b71c1c]">{c.leeward.toFixed(3)}</td>
                        <td className="p-3 font-bold">{c.side.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="bg-[#1a3a5c] text-white font-bold px-3 py-1.5 rounded mb-4 inline-block">3 · Roof External Pressure Coefficients (Cp)</h3>
            <div className="border border-[#c0cfe0] rounded bg-white overflow-x-auto">
              <table className="w-full text-center border-collapse">
                <thead>
                  <tr className="bg-[#1a3a5c] text-white text-sm">
                    <th className="p-3">Horizontal Distance from Windward Edge</th>
                    {dirs.map(d => <th key={d} className="p-3">{d} Wind</th>)}
                  </tr>
                </thead>
                <tbody>
                  {res.roof_zones.map(z => (
                    <tr key={z.description} className="border-b border-gray-200">
                      <td className="p-3 font-medium text-left px-6">{z.description}</td>
                      {dirs.map(d => (
                        <td key={d} className="p-3">{z.Cp[d].toFixed(3)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm mt-3 text-[#666]">Note: This tool uses basic Figure 27.3-1 values. For roofs with multiple Cp options (e.g. negative and positive), the conservative negative value is often shown.</p>
          </section>
        </div>
      )}
    </div>
  );
}

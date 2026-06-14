import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { useAppContext } from '../../AppContext';
import { Maximize2, Minimize2 } from 'lucide-react';

export function ExportPDFTab() {
  const { state } = useAppContext();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (state.pressures.calculated) {
      generatePDF(true);
    }
  }, [state]);

  const generatePDF = (preview = false) => {
    const doc = new jsPDF() as any;
    const { project, building, wind, velocity, cp, pressures, stories } = state;

    let currentY = 20;

    const title = (text: string) => {
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(26, 58, 92);
      doc.text(text, 14, currentY);
      currentY += 8;
    };

    const subtitle = (text: string) => {
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(26, 58, 92);
      doc.text(text, 14, currentY);
      currentY += 6;
    };

    const normal = (text: string, x = 14) => {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(50, 50, 50);
      doc.text(text, x, currentY);
      currentY += 5;
    };

    const formula = (text: string) => {
      doc.setFontSize(10);
      doc.setFont('courier', 'italic');
      doc.setTextColor(46, 125, 50);
      doc.text(text, 20, currentY);
      currentY += 7;
    };

    // Header
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 58, 92);
    doc.text('Wind Analysis Report - ASCE 7-16', 14, currentY);
    currentY += 10;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50, 50, 50);
    doc.text(`Project: ${project.project_name || 'N/A'}`, 14, currentY);
    doc.text(`Engineer: ${project.engineer || 'N/A'}`, 110, currentY);
    currentY += 5;
    doc.text(`Location: ${project.location || 'N/A'}`, 14, currentY);
    doc.text(`Date: ${project.date || 'N/A'}`, 110, currentY);
    currentY += 10;

    // 1. Building Data
    title('1. Building Data & Geometry');
    doc.autoTable({
      startY: currentY,
      head: [['Parameter', 'Value', 'Parameter', 'Value']],
      body: [
        ['Dimensions (L x B)', `${building.length} ft x ${building.width} ft`, 'Mean Roof Height (h)', `${building.height} ft`],
        ['Roof Type', `${building.roof_type}`, 'Roof Pitch (\u03B8)', `${building.roof_pitch}\xB0`],
        ['Risk Category', building.risk_category, 'Enclosure', building.enclosure.classification]
      ],
      theme: 'grid',
      headStyles: { fillColor: [26, 58, 92], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { top: 10 }
    });
    currentY = doc.lastAutoTable.finalY + 10;

    // 2. Wind Parameters
    title('2. Wind Parameters & Factors');
    normal(`Basic Wind Speed (V): ${wind.V} mph`);
    normal(`Wind Directionality Factor (Kd): ${wind.Kd}`);
    normal(`Ground Elevation Factor (Ke): ${wind.Ke}`);
    normal(`Gust Effect Factor (G): ${wind.G} (${wind.flex_mode === 'rigid' ? 'Rigid' : 'Flexible'})`);
    currentY += 3;

    subtitle('Exposure & Topographic Factor (Kzt) by Direction');
    doc.autoTable({
      startY: currentY,
      head: [['Direction', 'Exposure', 'Kzt']],
      body: ['North', 'South', 'East', 'West'].map(d => [d, wind.exposure[d] as string, wind.Kzt[d] as number]),
      theme: 'grid',
      headStyles: { fillColor: [26, 58, 92], fontSize: 9 },
      bodyStyles: { fontSize: 9 }
    });
    currentY = doc.lastAutoTable.finalY + 10;

    // 3. Velocity Pressures
    if (velocity.calculated) {
      if (currentY > 220) { doc.addPage(); currentY = 20; }
      
      title('3. Velocity Pressures (qz & qh)');
      normal('Calculated according to ASCE 7-16 Eq. 26.10-1:');
      formula(`qz = 0.00256 * Kz * Kzt * Kd * Ke * V^2  (lb/ft^2)`);
      
      subtitle('qh at Mean Roof Height (h)');
      const qhBody = [['North', 'South', 'East', 'West'], [
        velocity.qh_values['North']?.toFixed(2) || '0',
        velocity.qh_values['South']?.toFixed(2) || '0',
        velocity.qh_values['East']?.toFixed(2) || '0',
        velocity.qh_values['West']?.toFixed(2) || '0'
      ]];

      doc.autoTable({
        startY: currentY,
        head: [qhBody[0]],
        body: [qhBody[1]],
        theme: 'grid',
        headStyles: { fillColor: [46, 125, 50], fontSize: 9 },
        bodyStyles: { fontSize: 9 }
      });
      currentY = doc.lastAutoTable.finalY + 10;

      subtitle('qz by Story Height');
      const heights = Object.keys(velocity.qz_results).map(Number).sort((a,b)=>a-b);
      const qzRows = heights.map(z => {
        return [
          z.toString(),
          velocity.qz_results[z]['North']?.qz.toFixed(2) || '0',
          velocity.qz_results[z]['South']?.qz.toFixed(2) || '0',
          velocity.qz_results[z]['East']?.qz.toFixed(2) || '0',
          velocity.qz_results[z]['West']?.qz.toFixed(2) || '0'
        ];
      });

      doc.autoTable({
        startY: currentY,
        head: [['Height z (ft)', 'North qz (psf)', 'South qz (psf)', 'East qz (psf)', 'West qz (psf)']],
        body: qzRows,
        theme: 'grid',
        headStyles: { fillColor: [46, 125, 50], fontSize: 9 },
        bodyStyles: { fontSize: 9 }
      });
      currentY = doc.lastAutoTable.finalY + 10;
    }

    // 4. Pressure Coefficients
    if (cp.calculated) {
      if (currentY > 200) { doc.addPage(); currentY = 20; }
      
      title('4. Pressure Coefficients (Cp)');
      normal(`Internal Pressure Coefficient (GCpi) = \xB1${cp.GCpi}`);
      currentY += 3;

      subtitle('Wall External Pressure Coefficients (Cp)');
      const cpRows = ['North', 'South', 'East', 'West'].map(d => {
        const c = cp.wall_cp[d];
        return [d, c.L_B_ratio.toFixed(2), c.windward.toFixed(2), c.leeward.toFixed(2), c.side.toFixed(2)];
      });

      doc.autoTable({
        startY: currentY,
        head: [['Wind Direction', 'L/B Ratio', 'Windward Cp', 'Leeward Cp', 'Side Wall Cp']],
        body: cpRows,
        theme: 'grid',
        headStyles: { fillColor: [26, 58, 92], fontSize: 9 },
        bodyStyles: { fontSize: 9 }
      });
      currentY = doc.lastAutoTable.finalY + 10;
    }

    // 5. Final Design Wind Pressures
    if (pressures.calculated) {
      if (currentY > 180) { doc.addPage(); currentY = 20; }
      
      title('5. Design Wind Pressures (p)');
      normal('Calculated according to ASCE 7-16 Eq. 27.3-1:');
      formula(`p = q * G * Cp - qi * (+/- GCpi)  (lb/ft^2)`);
      currentY += 3;

      subtitle('Wall Minimum and Maximum Pressures');
      const pRows: any[] = [];
      const dirs = ['North', 'South', 'East', 'West'];
      
      dirs.forEach(d => {
        pRows.push([{ content: `${d} Wind Direction`, colSpan: 6, styles: { fillColor: [228, 236, 245], fontStyle: 'bold', textColor: [26,58,92] } }]);
        pressures.results[d].forEach((row: any) => {
          pRows.push([
            row.z.toFixed(1),
            row.ww_pos.toFixed(2),
            row.ww_neg.toFixed(2),
            row.lw_pos.toFixed(2),
            row.sw_pos.toFixed(2),
            row.sw_neg.toFixed(2)
          ]);
        });
      });

      doc.autoTable({
        startY: currentY,
        head: [['z (ft)', 'WW (+GCpi)', 'WW (-GCpi)', 'LW (+GCpi)', 'Side (+GCpi)', 'Side (-GCpi)']],
        body: pRows,
        theme: 'grid',
        headStyles: { fillColor: [26, 58, 92], fontSize: 9 },
        bodyStyles: { fontSize: 8 }
      });
      currentY = doc.lastAutoTable.finalY + 10;
      
      if (currentY > 200) { doc.addPage(); currentY = 20; }
      
      subtitle('Roof Minimum and Maximum Pressures');
      const roofRows: any[] = [];
      dirs.forEach(d => {
        roofRows.push([{ content: `${d} Wind`, colSpan: 4, styles: { fillColor: [228, 236, 245], fontStyle: 'bold', textColor: [26,58,92] } }]);
        const items = pressures.roof_results.filter((x: any) => x.windDir === d);
        items.forEach((r: any) => {
          roofRows.push([r.zone, r.cp.toFixed(3), r.p_pos.toFixed(2), r.p_neg.toFixed(2)]);
        });
      });

      doc.autoTable({
        startY: currentY,
        head: [['Zone', 'Cp', 'p (+GCpi)', 'p (-GCpi)']],
        body: roofRows,
        theme: 'grid',
        headStyles: { fillColor: [26, 58, 92], fontSize: 9 },
        bodyStyles: { fontSize: 9 }
      });
    }

    if (preview) {
      setPdfUrl(doc.output('bloburl'));
    } else {
      doc.save(`${project.project_name || 'Wind_Report'}.pdf`);
    }
  };

  if (!state.pressures.calculated) {
    return (
      <div className="p-8 max-w-4xl mx-auto pb-16 h-full flex flex-col justify-center items-center text-center">
        <div className="text-6xl mb-6">📄</div>
        <h2 className="text-[#1a3a5c] text-3xl font-bold mb-4">Export Analysis Report</h2>
        <div className="mt-6 text-[#c62828] font-medium bg-[#ffebee] px-4 py-2 rounded">
          ⚠️ Please complete calculations on the "Wind Pressures" tab before previewing or exporting.
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col bg-[#f4f6f9] ${isFullscreen ? 'fixed inset-0 z-50 p-4' : 'h-full p-6'}`}>
      <div className="flex justify-between flex-wrap gap-4 items-center mb-4 bg-white p-4 rounded-lg shadow-sm border border-[#c0cfe0]">
        <div>
          <h2 className="text-[#1a3a5c] text-2xl font-bold">PDF Report Preview</h2>
          <p className="text-sm text-[#666]">Previewing generated calculation steps and tables.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex items-center gap-2 px-4 py-2 rounded bg-[#e4ecf5] hover:bg-[#d0dce8] text-[#1a3a5c] font-bold transition-colors"
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </button>
          <button 
            onClick={() => generatePDF(false)}
            className="flex items-center gap-2 px-6 py-2 rounded bg-[#1a3a5c] hover:bg-[#2e5f8a] text-white font-bold transition-colors shadow-sm"
          >
            💾 Download PDF
          </button>
        </div>
      </div>

      <div className={`flex-1 border-2 border-[#c0cfe0] rounded-xl overflow-hidden bg-white shadow-lg ${isFullscreen ? 'h-full' : 'min-h-[600px]'}`}>
        {pdfUrl ? (
          <iframe 
            src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`} 
            className="w-full h-full border-none"
            title="PDF Preview"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-[#666]">
            Generating preview...
          </div>
        )}
      </div>
    </div>
  );
}

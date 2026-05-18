import * as XLSX from 'xlsx';

export default function History({ historyData }) {
  const exportToExcel = () => {
    const data = historyData.map((item) => ({
      'Waktu (Timestamp)': item.timestamp,
      'Derajat Kemiringan': `${item.angle}°`,
      'Status Evaluasi': item.status === 'Good' ? 'BAIK' : 'BURUK',
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Riwayat Postur');

    // Auto-size columns
    const colWidths = [
      { wch: 22 }, // Waktu
      { wch: 18 }, // Derajat
      { wch: 16 }, // Status
    ];
    worksheet['!cols'] = colWidths;

    XLSX.writeFile(workbook, `Riwayat_Postur_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-[1400px]">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-[#1A1A1A] tracking-tight leading-none">Riwayat Postur</h2>
          <p className="text-[#A0A0A0] text-sm mt-1 font-semibold tracking-wide">Log aktivitas sensor secara real-time</p>
        </div>
        {historyData.length > 0 && (
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#2A2A2A] active:scale-[0.97] text-[#C8E64A] text-xs font-bold rounded-xl shadow-lg shadow-black/10 transition-all duration-200 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Ekspor Excel
          </button>
        )}
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-hidden">
        {historyData.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-slate-400">
            <svg className="w-16 h-16 mb-4 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
            <p className="font-semibold">Belum ada data tersedia</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Waktu (Timestamp)</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Derajat Kemiringan</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status Evaluasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyData.map((item, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-3 text-xs font-medium text-slate-500">{item.timestamp}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#1A1A1A]">{item.angle}°</span>
                        <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${item.status === 'Good' ? 'bg-emerald-400' : 'bg-rose-500'}`} style={{ width: `${Math.min((item.angle / 45) * 100, 100)}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${item.status === 'Good'
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                        : 'bg-rose-50 text-rose-600 border border-rose-200'
                        }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'Good' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                        {item.status === 'Good' ? 'BAIK' : 'BURUK'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

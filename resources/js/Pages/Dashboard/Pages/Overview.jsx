import { Suspense, useMemo, useState, useEffect } from 'react'
import { ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, BarChart, Bar } from 'recharts'
import SkeletonViewer from '../Components/SkeletonViewer'

export default function Overview({ currentAngle, bottomAngle, angleThreshold, isOnline, historyData, chartData, weeklyChart, stats }) {
  const [activeChart, setActiveChart] = useState('top')
  const isGoodPosture = currentAngle <= angleThreshold && (bottomAngle || 0) <= angleThreshold

  const [displayStats, setDisplayStats] = useState(stats)

  useEffect(() => {
    setDisplayStats(prev => {
      const backendGood = stats?.goodDuration || 0;
      const backendBad = stats?.badDuration || 0;

      // Cegah mundur karena delay jaringan: gunakan nilai tertinggi.
      // Tapi jika selisih terlalu jauh (misal > 10 detik, tanda sesi baru/reset), maka ikuti backend.
      const newGood = Math.abs(prev.goodDuration - backendGood) > 10 ? backendGood : Math.max(prev.goodDuration, backendGood);
      const newBad = Math.abs(prev.badDuration - backendBad) > 10 ? backendBad : Math.max(prev.badDuration, backendBad);

      return {
        ...stats,
        goodDuration: newGood,
        badDuration: newBad,
      };
    });
  }, [stats])

  const [hideTooltip, setHideTooltip] = useState(false);

  useEffect(() => {
    const handleOutsideInteraction = (e) => {
      if (!e.target.closest('.recharts-wrapper')) {
        setHideTooltip(true);
      }
    };
    
    document.addEventListener('touchstart', handleOutsideInteraction);
    document.addEventListener('mousedown', handleOutsideInteraction);
    return () => {
      document.removeEventListener('touchstart', handleOutsideInteraction);
      document.removeEventListener('mousedown', handleOutsideInteraction);
    };
  }, []);

  useEffect(() => {
    if (!isOnline) return;

    const interval = setInterval(() => {
      setDisplayStats(prev => ({
        ...prev,
        goodDuration: isGoodPosture ? prev.goodDuration + 1 : prev.goodDuration,
        badDuration: !isGoodPosture ? prev.badDuration + 1 : prev.badDuration
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [isOnline, isGoodPosture]);

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-[1400px]">

      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-[#1A1A1A] tracking-tight leading-none">Dashboard</h2>
        <p className="text-[#A0A0A0] text-sm mt-1 font-semibold tracking-wide">Health Records</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* --- TOP ROW --- */}

        {/* Left Large Card: Analytics (Span 8) */}
        <div className="lg:col-span-8 bg-white rounded-[2rem] p-5 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-4 h-4 rounded-md bg-[#D4F766]"></div>
            <span className="text-sm font-semibold text-slate-700">Analytics</span>
          </div>

          <div className="flex justify-between items-end mb-6">
            <div className="flex flex-col">
              <span className="text-slate-500 font-semibold mb-1">Deviasi Thoracic</span>
              <div className="flex items-start gap-2">
                <span className="text-3xl leading-none font-medium tracking-tighter text-[#1A1A1A]">{currentAngle}<sup className="text-lg">°</sup></span>
              </div>
            </div>

            <div className="flex flex-col">
              <span className="text-slate-500 font-semibold mb-1">Deviasi Lumbar</span>
              <div className="flex items-start gap-2">
                <span className="text-3xl leading-none font-medium tracking-tighter text-[#1A1A1A]">{bottomAngle}<sup className="text-lg">°</sup></span>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-2 text-slate-300">
              <button className="hover:text-slate-600 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button className="hover:text-slate-600 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                </svg>
              </button>
            </div>
          </div>

          {/* Chart */}
          <div className="h-[160px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart 
                data={(chartData?.[activeChart] || [])} 
                margin={{ top: 5, right: 0, left: -20, bottom: 0 }}
                onTouchStart={() => setHideTooltip(false)}
                onMouseMove={() => setHideTooltip(false)}
              >
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D4F766" stopOpacity={0.7} />
                    <stop offset="100%" stopColor="#D4F766" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} domain={[0, 90]} ticks={[0, 30, 60, 90]} />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (hideTooltip || !active || !payload || !payload.length) return null;
                    const displayLabel = payload[0].payload.label || label;
                    return (
                      <div className="bg-white p-3 rounded-xl shadow-[0_4px_12px_-2px_rgba(0,0,0,0.1)] border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 mb-1">{displayLabel}</p>
                        <p className="text-sm font-black text-slate-800">
                          Deviasi: <span className="text-[#1A1A1A]">{payload[0].value}°</span>
                        </p>
                      </div>
                    );
                  }} 
                />

                <Area type="monotone" dataKey="angle" stroke="#1A1A1A" strokeWidth={3} fill="url(#areaGradient)" />
                <ReferenceLine y={angleThreshold} stroke="#f43f5e" strokeWidth={2} strokeDasharray="6 3" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Chart Toggles */}
          <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-2">
            <button
              onClick={() => setActiveChart('top')}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${activeChart === 'top'
                ? 'bg-[#D4F766] text-slate-800'
                : 'border border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
            >
              Grafik Sensor Atas
            </button>
            <button
              onClick={() => setActiveChart('bottom')}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${activeChart === 'bottom'
                ? 'bg-[#D4F766] text-slate-800'
                : 'border border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
            >
              Grafik Sensor Bawah
            </button>
          </div>
        </div>

        {/* Right Small Cards (Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-4">

          <div className="grid grid-cols-2 gap-4 h-full">
            {/* Box 1: Postur Buruk */}
            <div className="bg-white rounded-[2rem] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div>
                <span className="text-slate-400 font-semibold mb-2 block">Waktu Buruk</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-medium tracking-tighter text-[#1A1A1A]">{Math.floor(displayStats.badDuration / 60)}</span>
                  <span className="text-xl font-medium text-[#1A1A1A]">m {displayStats.badDuration % 60}s</span>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-semibold mt-4 block">Catatan postur buruk hari ini</span>
            </div>

            {/* Box 2: Total Sesi */}
            <div className="bg-white rounded-[2rem] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#D4F766]"></div>
                  <span className="text-[10px] font-bold text-slate-800">Sesi</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1A1A1A]"></div>
                  <span className="text-[10px] font-bold text-slate-800">Total</span>
                </div>
              </div>

              <div>
                <div className="flex items-start gap-1">
                  <span className="text-3xl font-medium tracking-tighter text-[#1A1A1A]">{historyData.length}</span>
                </div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mt-1">Sesi Aktif</span>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-[8px] text-slate-400 font-bold uppercase tracking-widest leading-tight">
                SESI POSTUR BERDASARKAN
                <br />
                SENSOR PINTAR
              </div>
            </div>
          </div>

          {/* Box 3: Postur Baik (Pulse like) */}
          <div className="bg-[#E0F2FE] rounded-[2rem] p-4 border border-blue-100 flex flex-col justify-between">
            <span className="text-blue-400 font-semibold mb-2 text-sm">{Math.floor(displayStats.goodDuration / 60)}:{displayStats.goodDuration % 60 < 10 ? '0' + displayStats.goodDuration % 60 : displayStats.goodDuration % 60} Durasi Baik</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-light tracking-tighter text-[#1A1A1A]">{displayStats.goodDuration}</span>
              <span className="text-lg font-light text-[#1A1A1A]">sec</span>
            </div>
            <span className="text-[10px] text-blue-400 font-semibold mt-2 block">Total durasi postur idaman</span>
          </div>

          {/* Box 4: Bottom splits */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-[1.5rem] p-4 border border-slate-100 shadow-sm flex flex-col justify-center">
              <span className="text-2xl font-medium tracking-tighter text-[#1A1A1A]">{angleThreshold}<sup className="text-lg">°</sup></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-2">Batas Sudut</span>
            </div>
            <div className="bg-white rounded-[1.5rem] p-4 border border-slate-100 shadow-sm flex flex-col justify-center">
              <span className="text-2xl font-medium tracking-tighter text-[#1A1A1A]">{displayStats?.alertsCount || 0}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-2">Koreksi Selesai</span>
            </div>
          </div>

        </div>

        {/* --- BOTTOM ROW --- */}

        {/* Bottom Left: 3D Model (Span 4) */}
        <div className="lg:col-span-4 rounded-[2.5rem] bg-[#111111] relative overflow-hidden shadow-sm min-h-[220px] flex items-center justify-center border border-slate-800">
          {/* Model 3D Wrapper */}
          <div className="w-full h-full absolute inset-0 z-20 cursor-move flex items-center justify-center">
            <SkeletonViewer lateralAngle={currentAngle} sagittalAngle={bottomAngle || 0} isGoodPosture={isGoodPosture} />
          </div>
        </div>

        {/* Bottom Mid: Weekly Corrections Chart (Span 3) */}
        <div className="lg:col-span-3 bg-white rounded-[2rem] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Koreksi Mingguan</span>
          <div className="h-[110px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={(weeklyChart || []).map((item, idx) => ({ ...item, uniqueKey: `${item.name}-${idx}` }))}
                margin={{ top: 12, right: 8, left: 8, bottom: 0 }}
                onTouchStart={() => setHideTooltip(false)}
                onMouseMove={() => setHideTooltip(false)}
              >
                <defs>
                  <linearGradient id="weeklyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D4F766" stopOpacity={0.6} />
                    <stop offset="50%" stopColor="#D4F766" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#D4F766" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="uniqueKey"
                  tickFormatter={(val) => val.split('-')[0]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }}
                  dy={6}
                />
                <YAxis hide domain={[0, dataMax => Math.max(dataMax, 5)]} />
                <Tooltip
                  cursor={{ stroke: '#D4F766', strokeWidth: 1, strokeDasharray: '4 4' }}
                  content={({ active, payload }) => {
                    if (hideTooltip || !active || !payload || !payload.length) return null;
                    return (
                      <div className="bg-[#1A1A1A] text-white px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-lg">
                        <span className="text-[#D4F766]">{payload[0].value}</span> koreksi
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="uv"
                  stroke="#c5e84d"
                  strokeWidth={2.5}
                  fill="url(#weeklyGradient)"
                  dot={{ r: 4.5, fill: '#D4F766', stroke: '#fff', strokeWidth: 2.5 }}
                  activeDot={{ r: 6, fill: '#D4F766', stroke: '#1A1A1A', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom Right: Action Box (Span 5) */}
        <div className="lg:col-span-5 bg-white rounded-[2rem] p-5 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <h3 className="text-2xl font-medium tracking-tight text-[#1A1A1A] max-w-[200px] leading-tight mt-2 uppercase">
              {isGoodPosture ? "POSTUR ANDA AMAN" : "PERBAIKI POSTUR SEKARANG"}
            </h3>
            <p className="text-xs text-slate-400 font-semibold text-right max-w-[120px]">
              {isGoodPosture ? "Pertahankan posisi duduk ini." : "Tunggu 2 detik, kembalikan ke posisi lurus!"}
            </p>
          </div>

          <div className="flex items-center justify-between mt-6 bg-[#F5F6F8] p-3 rounded-full">
            <span className="bg-white px-4 py-1.5 rounded-full text-xs font-bold text-slate-800 shadow-sm">{currentAngle.toFixed(1)}<sup>°</sup></span>
            <span className="text-[10px] font-bold text-slate-500 ml-4">
              Sistem {isOnline ? "Online" : "Offline"} | Sudut Normal Maks {angleThreshold}<sup>°</sup>
            </span>
            <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center ml-auto">
              <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
              </svg>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

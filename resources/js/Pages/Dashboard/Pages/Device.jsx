export default function Device({ currentAngle, bottomAngle, angleThreshold, isOnline }) {
  const isGoodPosture = currentAngle <= angleThreshold && (bottomAngle || 0) <= angleThreshold

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-[1400px]">
      <div>
        <h2 className="text-2xl font-black text-[#1A1A1A] tracking-tight leading-none">Status Perangkat</h2>
        <p className="text-[#A0A0A0] text-sm mt-1 font-semibold tracking-wide">Informasi teknis dan konektivitas hardware</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-[2rem] p-5 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-slate-50 rounded-[1rem] flex items-center justify-center border border-slate-100">
              <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2-2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A1A1A]">Modul Sensor</h3>
              <p className="text-xs font-semibold text-slate-400">ESP32-C3 + 2× MPU6050</p>
            </div>
          </div>

          <div className="space-y-3">
            {/* Koneksi */}
            <div className="flex justify-between items-center p-3 rounded-[1.25rem] bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.906 14.142 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"></path></svg>
                </div>
                <span className="text-sm font-semibold text-slate-700">Koneksi</span>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${isOnline ? 'bg-[#D4F766] text-slate-800' : 'bg-rose-100 text-rose-700'}`}>
                {isOnline ? 'TERHUBUNG' : 'TIDAK TERHUBUNG'}
              </span>
            </div>

            {/* Protokol */}
            <div className="flex justify-between items-center p-3 rounded-[1.25rem] bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <span className="text-sm font-semibold text-slate-700">Protokol</span>
              </div>
              <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-1 rounded shadow-sm border border-slate-100">MQTT</span>
            </div>

            {/* Sinkronisasi Terakhir */}
            <div className="flex justify-between items-center p-3 rounded-[1.25rem] bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <span className="text-sm font-semibold text-slate-700">Sinkr. Terakhir</span>
              </div>
              {isOnline ? (
                <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-1 rounded shadow-sm border border-slate-100">{new Date().toLocaleTimeString('id-ID')}</span>
              ) : (
                <span className="text-xs font-bold text-slate-400">–</span>
              )}
            </div>
          </div>
        </div>

        {/* Live Telemetry */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-[2rem] p-5 text-white relative overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div className="absolute -right-10 -top-10 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl"></div>

          <h3 className="text-sm font-bold text-indigo-200 mb-4 relative z-10">Live Telemetry</h3>

          {isOnline ? (
            <div className="grid grid-cols-2 gap-3 relative z-10">
              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-[1rem] border border-white/10">
                <div className="text-indigo-300 text-[10px] font-bold mb-1 tracking-wider">DEVIASI THORACIC</div>
                <div className="text-2xl font-medium">{currentAngle}°</div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-[1rem] border border-white/10">
                <div className="text-indigo-300 text-[10px] font-bold mb-1 tracking-wider">DEVIASI LUMBAR</div>
                <div className="text-2xl font-medium">{bottomAngle}°</div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-[1rem] border border-white/10">
                <div className="text-indigo-300 text-[10px] font-bold mb-1 tracking-wider">STATUS POSTUR</div>
                <div className={`text-sm font-bold mt-1 ${isGoodPosture ? 'text-emerald-400' : 'text-rose-400 animate-pulse'}`}>
                  {isGoodPosture ? 'BAIK' : 'BURUK'}
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-[1rem] border border-white/10">
                <div className="text-indigo-300 text-[10px] font-bold mb-1 tracking-wider">STATUS MOTOR</div>
                <div className={`text-sm font-bold mt-1 ${isGoodPosture ? 'text-indigo-200' : 'text-rose-400 animate-pulse'}`}>
                  {isGoodPosture ? 'NONAKTIF' : 'BERGETAR'}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 relative z-10">
              <div className="bg-white/5 p-3 rounded-[1rem] border border-white/5">
                <div className="text-indigo-400/50 text-[10px] font-bold mb-1 tracking-wider">DEVIASI THORACIC</div>
                <div className="text-2xl font-medium text-slate-500">–</div>
              </div>
              <div className="bg-white/5 p-3 rounded-[1rem] border border-white/5">
                <div className="text-indigo-400/50 text-[10px] font-bold mb-1 tracking-wider">DEVIASI LUMBAR</div>
                <div className="text-2xl font-medium text-slate-500">–</div>
              </div>
              <div className="bg-white/5 p-3 rounded-[1rem] border border-white/5 col-span-2">
                <div className="text-indigo-400/50 text-[10px] font-bold mb-1 tracking-wider">STATUS</div>
                <div className="text-sm font-bold mt-1 text-slate-500">–</div>
              </div>
            </div>
          )}

          <div className="mt-4 relative z-10 bg-black/20 p-3 rounded-[1rem] font-mono text-[10px] text-indigo-200/70">
            {isOnline ? (
              <>
                <div>&gt; MPU6050_Init()... OK (0x68, 0x69)</div>
                <div>&gt; WiFi.begin()... OK</div>
                <div>&gt; MQTT.connect()... OK</div>
                <div className="text-emerald-400 mt-1">&gt; [SYS] Publishing @ 2s interval via MQTT</div>
              </>
            ) : (
              <>
                <div className="text-slate-500">&gt; MPU6050_Init()... –</div>
                <div className="text-slate-500">&gt; WiFi.begin()... –</div>
                <div className="text-slate-500">&gt; MQTT.connect()... –</div>
                <div className="text-amber-500/70 mt-1 animate-pulse">&gt; [SYS] Waiting for device...</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

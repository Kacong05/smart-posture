import { useState } from 'react'

export default function Settings({ angleThreshold, setAngleThreshold, saveThreshold }) {
  const [pendingThreshold, setPendingThreshold] = useState(angleThreshold)
  const [saved, setSaved] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  function handleSave() {
    setAngleThreshold(pendingThreshold)
    saveThreshold(pendingThreshold)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function onSaveClick() {
    if (pendingThreshold !== angleThreshold) {
      setShowConfirm(true)
    }
  }

  const hasChanges = pendingThreshold !== angleThreshold

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-[1400px]">
      <div>
        <h2 className="text-2xl font-black text-[#1A1A1A] tracking-tight leading-none">Pengaturan</h2>
        <p className="text-[#A0A0A0] text-sm mt-1 font-semibold tracking-wide">Sesuaikan sensitivitas alat Smart Posture Anda</p>
      </div>

      <div className="bg-white rounded-[1.75rem] p-5 lg:p-5 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] max-w-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <svg className="w-40 h-40" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0z" clipRule="evenodd" /></svg>
        </div>

        <div className="relative z-10 space-y-6">
          <div>
            <h3 className="text-base font-bold text-[#1A1A1A] mb-0.5">Batas Toleransi Sudut</h3>
            <p className="text-xs text-slate-400 mb-5 font-medium">Tentukan batas maksimal kemiringan punggung sebelum peringatan getaran.</p>

            <div className="bg-slate-50 p-3.5 rounded-[1.25rem] border border-slate-100 mb-5 flex flex-col items-center justify-center">
              <span className="text-[10px] font-bold text-slate-400 mb-0.5 tracking-wider uppercase">Dipilih</span>
              <div className="text-3xl font-black text-[#1A1A1A] tracking-tight">{pendingThreshold}°</div>
            </div>

            <div className="px-1 mb-1">
              <input
                type="range"
                min="20"
                max="30"
                step="5"
                value={pendingThreshold}
                onChange={(e) => setPendingThreshold(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-600 transition-all [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5"
              />
              <div className="flex justify-between text-xs font-bold text-slate-400 mt-3 px-1">
                <span>20°</span>
                <span>25°</span>
                <span>30°</span>
              </div>
            </div>

          </div>

          <div>
            <p className="text-[10px] font-bold text-slate-400 mb-2.5 tracking-wider uppercase">Pilihan Level</p>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { value: 20, label: 'Normal' },
                { value: 25, label: 'Sedang' },
                { value: 30, label: 'Parah' },
              ].map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setPendingThreshold(value)}
                  className={`py-2.5 rounded-[1.1rem] font-bold transition-all border ${
                    pendingThreshold === value
                      ? 'bg-[#1A1A1A] border-[#1A1A1A] text-[#D4F766] shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-lg">{value}°</span>
                  <span className="block text-[10px] font-semibold mt-0.5 opacity-80">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={onSaveClick}
            disabled={!hasChanges}
            className={`w-full font-bold py-2.5 rounded-[1rem] shadow-sm transition-all active:scale-[0.98] flex justify-center items-center gap-2 text-sm ${
              saved
                ? 'bg-[#D4F766] text-slate-800'
                : hasChanges
                ? 'bg-[#1A1A1A] hover:bg-black text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-400'
            }`}
          >
            {saved ? (
              <><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg> Tersimpan!</>
            ) : (
              <><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg> Simpan Perubahan</>
            )}
          </button>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-[2rem] p-6 w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mb-4 mx-auto">
              <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-base font-black text-center text-[#1A1A1A] mb-1.5">Konfirmasi Perubahan</h3>
            <p className="text-xs text-center text-slate-500 mb-5 font-medium leading-relaxed">
              Apakah Anda yakin ingin menyimpan perubahan toleransi sudut ini?
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 rounded-full text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={() => {
                  setShowConfirm(false)
                  handleSave()
                }}
                className="flex-1 py-2.5 rounded-full text-xs font-bold text-slate-900 bg-[#D4F766] hover:bg-[#c2e650] transition-colors shadow-sm"
              >
                Ya, Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

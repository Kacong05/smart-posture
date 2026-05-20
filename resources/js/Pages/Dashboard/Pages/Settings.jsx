import { useState, useEffect } from 'react'
import axios from 'axios'

export default function Settings({ angleThreshold, setAngleThreshold, saveThreshold, isOnline }) {
  const [pendingThreshold, setPendingThreshold] = useState(angleThreshold)
  const [saved, setSaved] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  // Vibration settings state
  const [vibroTrig, setVibroTrig] = useState(() => {
    const saved = localStorage.getItem('vibroTrig')
    return saved !== null ? parseInt(saved) : 1
  })
  const [vibroMode, setVibroMode] = useState(() => {
    const saved = localStorage.getItem('vibroMode')
    return saved !== null ? parseInt(saved) : 0
  })

  useEffect(() => {
    localStorage.setItem('vibroTrig', vibroTrig)
  }, [vibroTrig])

  useEffect(() => {
    localStorage.setItem('vibroMode', vibroMode)
  }, [vibroMode])
  const [vibroSending, setVibroSending] = useState(false)
  const [vibroSaved, setVibroSaved] = useState(false)
  const [vibroError, setVibroError] = useState(null)
  const [showVibroConfirm, setShowVibroConfirm] = useState(false)

  const trigOptions = [
    { value: 0, label: 'Instan', desc: 'Getaran langsung saat postur buruk' },
    { value: 1, label: '10 detik', desc: 'Tunggu 10 detik sebelum getaran' },
    { value: 2, label: '20 detik', desc: 'Tunggu 20 detik sebelum getaran' },
    { value: 3, label: '30 detik', desc: 'Tunggu 30 detik sebelum getaran' },
  ]

  const modeOptions = [
    { value: 0, label: 'Beep-beep', desc: 'Dua denyut pendek berulang' },
    { value: 1, label: 'Beep panjang', desc: 'Satu getaran panjang berulang' },
    { value: 2, label: 'Eskalasi', desc: 'Intensitas naik bertahap' },
  ]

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

  async function handleVibroSave() {
    if (!isOnline) {
      setVibroError('Tidak dapat mengirim data. Perangkat ESP32 sedang offline.')
      setShowVibroConfirm(false)
      return
    }

    setVibroSending(true)
    setVibroError(null)
    try {
      const res = await axios.post('/api/vibro/settings', {
        trig: vibroTrig,
        mode: vibroMode,
      })
      if (res.data.success) {
        setVibroSaved(true)
        setTimeout(() => setVibroSaved(false), 3000)
      }
    } catch (err) {
      setVibroError(err.response?.data?.message || 'Gagal mengirim ke perangkat')
      setTimeout(() => setVibroError(null), 5000)
    } finally {
      setVibroSending(false)
      setShowVibroConfirm(false)
    }
  }

  const hasChanges = pendingThreshold !== angleThreshold

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-[1400px]">
      <div>
        <h2 className="text-2xl font-black text-[#1A1A1A] tracking-tight leading-none">Pengaturan</h2>
        <p className="text-[#A0A0A0] text-sm mt-1 font-semibold tracking-wide">Sesuaikan sensitivitas dan setelan getaran alat Smart Posture Anda</p>
      </div>

      {/* ===== GRID: 2 kolom pada layar besar ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* ===== CARD 1: Batas Toleransi Sudut ===== */}
        <div className="bg-white rounded-[1.75rem] p-5 lg:p-5 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] relative overflow-hidden">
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
                    className={`py-2.5 rounded-[1.1rem] font-bold transition-all border ${pendingThreshold === value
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
              className={`w-full font-bold py-2.5 rounded-[1rem] shadow-sm transition-all active:scale-[0.98] flex justify-center items-center gap-2 text-sm ${saved
                  ? 'bg-[#D4F766] text-slate-800'
                  : hasChanges
                    ? 'bg-[#1A1A1A] hover:bg-black text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-400'
                }`}
            >
              {saved ? 'Tersimpan!' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>

        {/* ===== CARD 2: Setelan Getaran (MQTT) ===== */}
        <div className="bg-white rounded-[1.75rem] p-5 lg:p-5 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] relative overflow-hidden">
          <div className="relative z-10 space-y-5">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="text-base font-bold text-[#1A1A1A]">Setelan Getaran</h3>
              </div>
              <p className="text-xs text-slate-400 font-medium">Atur durasi trigger dan mode getaran perangkat ESP32 secara langsung dari web.</p>
            </div>

            {/* Durasi Trigger */}
            <div>
              <p className="text-[10px] font-bold text-slate-400 mb-2.5 tracking-wider uppercase">
                Durasi Trigger
              </p>
              <div className="grid grid-cols-2 gap-2">
                {trigOptions.map(({ value, label, desc }) => (
                  <button
                    key={value}
                    onClick={() => setVibroTrig(value)}
                    className={`relative p-3 rounded-[1rem] text-left transition-all border group ${vibroTrig === value
                        ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white shadow-md'
                        : 'bg-slate-50 border-slate-100 text-slate-700 hover:border-slate-300 hover:bg-white hover:shadow-sm'
                      }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold">{label}</span>
                    </div>
                    <p className={`text-[10px] font-medium leading-snug ${vibroTrig === value ? 'text-slate-300' : 'text-slate-400'}`}>
                      {desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Mode Getaran */}
            <div>
              <p className="text-[10px] font-bold text-slate-400 mb-2.5 tracking-wider uppercase">
                Mode Getaran
              </p>
              <div className="space-y-2">
                {modeOptions.map(({ value, label, desc }) => (
                  <button
                    key={value}
                    onClick={() => setVibroMode(value)}
                    className={`w-full flex items-center justify-between p-3 rounded-[1rem] text-left transition-all border ${vibroMode === value
                        ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white shadow-md'
                        : 'bg-slate-50 border-slate-100 text-slate-700 hover:border-slate-300 hover:bg-white hover:shadow-sm'
                      }`}
                  >
                    <div className="min-w-0">
                      <span className="text-sm font-bold block">{label}</span>
                      <span className={`text-[10px] font-medium ${vibroMode === value ? 'text-slate-300' : 'text-slate-400'}`}>{desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Status Warning if Offline */}
            {!isOnline && (
              <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold px-3 py-2.5 rounded-[1rem] animate-in fade-in duration-200">
                Perangkat ESP32 Sedang Offline. Sambungkan perangkat terlebih dahulu untuk mengirim setelan.
              </div>
            )}

            {/* Status Toast */}
            {vibroError && (
              <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold px-3 py-2.5 rounded-[1rem] animate-in fade-in duration-200">
                {vibroError}
              </div>
            )}

            {/* Kirim Button */}
            <button
              onClick={() => setShowVibroConfirm(true)}
              disabled={vibroSending || !isOnline}
              className={`w-full font-bold py-2.5 rounded-[1rem] shadow-sm transition-all active:scale-[0.98] flex justify-center items-center gap-2 text-sm ${vibroSaved
                  ? 'bg-[#D4F766] text-slate-800'
                  : vibroSending
                    ? 'bg-slate-200 text-slate-400 cursor-wait'
                    : !isOnline
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-[#1A1A1A] hover:bg-black text-white'
                }`}
            >
              {vibroSaved ? (
                'Terkirim ke Perangkat!'
              ) : vibroSending ? (
                'Mengirim...'
              ) : (
                'Kirim ke Perangkat'
              )}
            </button>

            {/* Info Box */}
            <div className="flex items-start gap-2.5 bg-slate-50 border border-slate-100 px-3 py-2.5 rounded-[1rem]">
              <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                Setelan ini dikirim langsung ke ESP32 via MQTT.
                Pastikan perangkat terhubung ke WiFi dan MQTT broker aktif.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ===== MODAL: Konfirmasi Batas Sudut ===== */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-[2rem] p-6 w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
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

      {/* ===== MODAL: Konfirmasi Kirim Getaran ===== */}
      {showVibroConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-[2rem] p-6 w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
            <h3 className="text-base font-black text-center text-[#1A1A1A] mb-1.5">Kirim ke Perangkat?</h3>
            <div className="bg-slate-50 rounded-[1rem] border border-slate-100 p-3 mb-4 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Durasi Trigger</span>
                <span className="text-xs font-bold text-[#1A1A1A]">{trigOptions[vibroTrig].label}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Mode Getaran</span>
                <span className="text-xs font-bold text-[#1A1A1A]">{modeOptions[vibroMode].label}</span>
              </div>
            </div>
            <p className="text-xs text-center text-slate-500 mb-5 font-medium leading-relaxed">
              Setelan ini akan langsung dikirim ke perangkat ESP32 melalui MQTT.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowVibroConfirm(false)}
                className="flex-1 py-2.5 rounded-full text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleVibroSave}
                disabled={vibroSending}
                className="flex-1 py-2.5 rounded-full text-xs font-bold text-white bg-[#1A1A1A] hover:bg-black transition-colors shadow-sm flex items-center justify-center gap-1.5"
              >
                {vibroSending ? 'Mengirim...' : 'Ya, Kirim'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

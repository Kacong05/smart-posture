import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'

export default function AuthPage({ onAuth }) {
  const location = useLocation()
  const [isSignUp, setIsSignUp] = useState(() => location.pathname === '/register')

  useEffect(() => {
    setIsSignUp(location.pathname === '/register')
  }, [location.pathname])
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await axios.get('/sanctum/csrf-cookie')
      const response = await axios.post('/api/login', loginData)

      if (response.data.user) {
        onAuth(response.data.user)
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Email atau password salah')
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (registerData.password !== registerData.password_confirmation) {
      setError('Password dan konfirmasi password tidak cocok')
      setLoading(false)
      return
    }

    try {
      await axios.get('/sanctum/csrf-cookie')
      const response = await axios.post('/api/register', registerData)

      if (response.data.user) {
        onAuth(response.data.user)
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-900 p-6">
      <div className={`relative w-full max-w-3xl min-h-[560px] md:min-h-0 md:h-[480px] bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-700 ${isSignUp ? 'sign-up-mode' : ''} flex flex-col md:block`}>

        {/* Forms Container */}
        <div className="absolute top-0 left-0 w-full h-full md:grid md:grid-cols-2">

          {/* Sign In Form */}
          <div className={`absolute md:relative top-0 left-0 w-full h-full md:w-auto md:h-auto flex items-center justify-center p-6 md:p-8 transition-all duration-700 ${isSignUp ? 'opacity-0 pointer-events-none' : 'opacity-100 z-10'}`}>
            <div className="w-full max-w-sm">
              <div className="flex justify-center mb-4 mt-8">
                <div className="relative group flex items-center justify-center transform transition-transform duration-300 group-hover:scale-110">
                  <img src="/posture-logo.png" alt="PostureApp Logo" className="w-10 h-10 object-contain mix-blend-multiply" />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-slate-800 mb-5 text-center tracking-tight">Masuk Akun</h2>

              <form onSubmit={handleLogin} className="space-y-3">
                <input
                  type="email"
                  placeholder="Email"
                  value={loginData.email}
                  onChange={e => setLoginData({ ...loginData, email: e.target.value })}
                  className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all font-normal text-slate-700 placeholder-slate-400"
                  required
                />
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={loginData.password}
                    onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                    className="w-full px-4 py-3 pr-12 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all font-normal text-slate-700 placeholder-slate-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-900 text-white text-sm font-semibold py-3.5 rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 disabled:opacity-70 mt-2 active:scale-[0.98]"
                >
                  {loading ? 'Memproses...' : 'MASUK'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-xs font-medium text-slate-400">Postur baik hari ini, kesehatan prima seumur hidup.</p>
                <button type="button" onClick={() => { setError(''); setIsSignUp(true) }} className="md:hidden mt-6 text-sm transition-colors w-full text-center block">
                  <span className="text-slate-800 font-normal">Belum punya akun?</span> <span className="font-bold text-blue-500 hover:text-blue-600">Daftar Sekarang</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sign Up Form */}
          <div className={`absolute md:relative top-0 left-0 w-full h-full md:w-auto md:h-auto flex items-center justify-center p-6 md:p-8 transition-all duration-700 ${isSignUp ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
            <div className="w-full max-w-sm">
              <h2 className="text-2xl font-bold text-slate-800 mb-5 text-center tracking-tight">Daftar Akun Baru</h2>

              <form onSubmit={handleRegister} className="space-y-2.5">
                <input
                  type="text"
                  placeholder="Nama Lengkap"
                  value={registerData.name}
                  onChange={e => setRegisterData({ ...registerData, name: e.target.value })}
                  className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all font-normal text-slate-700 placeholder-slate-400"
                  required
                />
                <input
                  type="email"
                  placeholder="Email Valid"
                  value={registerData.email}
                  onChange={e => setRegisterData({ ...registerData, email: e.target.value })}
                  className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all font-normal text-slate-700 placeholder-slate-400"
                  required
                />
                <div className="relative">
                  <input
                    type={showRegisterPassword ? "text" : "password"}
                    placeholder="Kata Sandi (Min. 8 karakter)"
                    value={registerData.password}
                    onChange={e => setRegisterData({ ...registerData, password: e.target.value })}
                    className="w-full px-4 py-3 pr-12 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all font-normal text-slate-700 placeholder-slate-400"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showRegisterPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showRegisterConfirmPassword ? "text" : "password"}
                    placeholder="Konfirmasi Kata Sandi"
                    value={registerData.password_confirmation}
                    onChange={e => setRegisterData({ ...registerData, password_confirmation: e.target.value })}
                    className="w-full px-4 py-3 pr-12 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all font-normal text-slate-700 placeholder-slate-400"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegisterConfirmPassword(!showRegisterConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showRegisterConfirmPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-900 text-white text-sm font-semibold py-3.5 rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 disabled:opacity-70 mt-2 active:scale-[0.98]"
                >
                  {loading ? 'Mendaftarkan...' : 'DAFTAR SEKARANG'}
                </button>

                <button type="button" onClick={() => { setError(''); setIsSignUp(false) }} className="md:hidden mt-6 text-sm transition-colors w-full text-center block">
                  <span className="text-slate-800 font-normal">Sudah punya akun?</span> <span className="font-bold text-blue-500 hover:text-blue-600">Masuk</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Overlay Panel */}
        <div className={`hidden md:block absolute top-0 left-1/2 w-1/2 h-full bg-slate-900 transition-all duration-700 ease-in-out z-10 ${isSignUp ? '-translate-x-full rounded-br-[80px] rounded-tr-[180px] rounded-l-3xl' : 'translate-x-0 rounded-bl-[80px] rounded-tl-[180px] rounded-r-3xl'} overflow-hidden`}>
          {/* Decorative background elements */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full blur-3xl -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500 rounded-full blur-3xl -ml-32 -mb-32"></div>
          </div>

          <div className="relative flex items-center justify-center h-full p-8 text-white z-10">
            {!isSignUp ? (
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-4 tracking-tight">Halo, Kawan!</h2>
                <p className="mb-8 text-sm text-slate-300 font-normal leading-relaxed px-4">Daftarkan diri Anda untuk mulai memantau dan memperbaiki kualitas postur tubuh Anda setiap hari.</p>
                <button
                  type="button"
                  onClick={() => { setError(''); setIsSignUp(true) }}
                  className="px-10 py-3 text-sm bg-white text-slate-900 hover:bg-slate-100 hover:shadow-xl hover:shadow-white/10 rounded-xl font-bold transition-all disabled:opacity-70 active:scale-[0.98]"
                >
                  BUAT AKUN BARU
                </button>
              </div>
            ) : (
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-4 tracking-tight">Selamat Datang!</h2>
                <p className="mb-8 text-sm text-slate-300 font-normal leading-relaxed px-4">Sudah punya akun? Silakan masuk untuk mengakses dashboard personal Anda.</p>
                <button
                  type="button"
                  onClick={() => { setError(''); setIsSignUp(false) }}
                  className="px-10 py-3 text-sm bg-white text-slate-900 hover:bg-slate-100 hover:shadow-xl hover:shadow-white/10 rounded-xl font-bold transition-all disabled:opacity-70 active:scale-[0.98]"
                >
                  MASUK AKUN
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Error Popup Modal */}
      {error && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-[320px] w-full transform transition-all scale-100 opacity-100 animate-in fade-in zoom-in duration-300">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-4 shadow-inner">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1.5">Terjadi Kesalahan</h3>
              <p className="text-sm text-slate-500 mb-6 font-medium">{error}</p>
              <button
                onClick={() => setError('')}
                className="w-full py-2.5 px-4 bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-rose-500/30"
              >
                Oke
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Eye, EyeOff, PawPrint, Mail, Lock, User,
  AlertCircle, CheckCircle2, Loader2,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const registerSchema = z
  .object({
    fullName:        z.string().min(1, 'Nama lengkap wajib diisi').min(2, 'Nama minimal 2 karakter').max(50, 'Nama maksimal 50 karakter'),
    email:           z.string().min(1, 'Email wajib diisi').email('Format email tidak valid'),
    password:        z.string().min(1, 'Password wajib diisi').min(6, 'Password minimal 6 karakter').max(72, 'Password maksimal 72 karakter'),
    confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Password dan konfirmasi password tidak cocok',
    path: ['confirmPassword'],
  })

const inputBase = 'w-full bg-slate-50 border rounded-xl pl-10 pr-4 py-3 text-sm text-slate-700 placeholder-slate-400 outline-none transition-all duration-200 focus:ring-2 focus:bg-white'
const inputNormal = `${inputBase} border-slate-200 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-400`
const inputError  = `${inputBase} border-red-300 focus:ring-red-500/20 focus:border-red-400`

export default function Register() {
  const { signUp, user } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm,  setShowConfirm]  = useState(false)
  const [authError,    setAuthError]    = useState('')
  const [successMsg,   setSuccessMsg]   = useState('')
  const [isLoading,    setIsLoading]    = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  })

  if (user) return <Navigate to="/" replace />

  const onSubmit = async (data) => {
    setAuthError('')
    setSuccessMsg('')
    setIsLoading(true)
    try {
      const { data: authData, error } = await signUp(data.email, data.password, data.fullName)
      if (error) {
        if (error.message.includes('User already registered') || error.message.includes('already been registered')) {
          setAuthError('Email ini sudah terdaftar. Silakan gunakan email lain atau login.')
        } else if (error.message.includes('Password should be')) {
          setAuthError('Password terlalu lemah. Gunakan kombinasi huruf, angka, dan simbol.')
        } else {
          setAuthError(error.message)
        }
        return
      }
      if (authData?.user && !authData.session) {
        setSuccessMsg('Registrasi berhasil! Silakan cek email Anda untuk konfirmasi akun.')
      } else {
        navigate('/', { replace: true })
      }
    } catch {
      setAuthError('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f0f7ff] flex items-center justify-center p-4">
      {/* Background decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-sky-300/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-orange-300/15 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl shadow-slate-200/60">
          {/* Logo & Title */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-sky-500 to-sky-600 rounded-2xl flex items-center justify-center shadow-lg shadow-sky-500/25 mb-4">
              <PawPrint className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Buat Akun Baru</h1>
            <p className="text-slate-400 text-sm mt-1">Mulai pantau hewan peliharaan Anda</p>
          </div>

          {/* Success Alert */}
          {successMsg && (
            <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-6">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <p className="text-emerald-600 text-sm leading-relaxed">{successMsg}</p>
            </div>
          )}

          {/* Auth Error Alert */}
          {authError && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-6">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <p className="text-red-500 text-sm leading-relaxed">{authError}</p>
            </div>
          )}

          {/* Form */}
          {!successMsg && (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label htmlFor="register-name" className="block text-sm font-semibold text-slate-600">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Nama lengkap Anda"
                    {...register('fullName')}
                    className={errors.fullName ? inputError : inputNormal}
                  />
                </div>
                {errors.fullName && (
                  <p className="text-red-500 text-xs flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" />{errors.fullName.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label htmlFor="register-email" className="block text-sm font-semibold text-slate-600">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    placeholder="nama@email.com"
                    {...register('email')}
                    className={errors.email ? inputError : inputNormal}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-xs flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" />{errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label htmlFor="register-password" className="block text-sm font-semibold text-slate-600">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Minimal 6 karakter"
                    {...register('password')}
                    className={`${errors.password ? inputError : inputNormal} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" />{errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label htmlFor="register-confirm" className="block text-sm font-semibold text-slate-600">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id="register-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Ulangi password Anda"
                    {...register('confirmPassword')}
                    className={`${errors.confirmPassword ? inputError : inputNormal} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={showConfirm ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" />{errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                id="register-submit"
                type="submit"
                disabled={isLoading}
                className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-sky-500/25 hover:shadow-sky-500/35 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" />Mendaftar...</>
                ) : (
                  'Daftar Sekarang'
                )}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-100" />
            <span className="text-slate-400 text-xs">atau</span>
            <div className="flex-1 h-px bg-slate-100" />
          </div>

          {/* Login Link */}
          <p className="text-center text-sm text-slate-500">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-sky-500 hover:text-sky-600 font-semibold transition-colors">
              Masuk di sini
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-400 text-xs mt-6">
          © {new Date().getFullYear()} PetCare App. All rights reserved.
        </p>
      </div>
    </div>
  )
}

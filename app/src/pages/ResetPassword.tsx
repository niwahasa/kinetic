import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { ShieldAlert, ArrowLeft, Lock, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { Link } from 'react-router'
import { trpc } from '@/providers/trpc'
import { toast } from 'sonner'
import PasswordStrengthMeter from '@/components/PasswordStrengthMeter'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const email = searchParams.get('email')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const [isPasswordStrong, setIsPasswordStrong] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const resetPasswordMutation = trpc.auth.resetPassword.useMutation({
    onSuccess: () => {
      setSuccess(true)
      setSubmitting(false)
      toast.success('Password updated successfully!')
      setTimeout(() => {
        navigate('/login')
      }, 3000)
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to reset password. The link may have expired.')
      setSubmitting(false)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!token || !email) {
      toast.error('Missing token or email parameter.')
      return
    }

    if (!password || !confirmPassword) {
      toast.error('Please fill in all fields.')
      return
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    if (!isPasswordStrong) {
      toast.error('Please choose a stronger password.')
      return
    }

    setSubmitting(true)
    resetPasswordMutation.mutate({
      email,
      token,
      password,
    })
  }

  const isLinkInvalid = !token || !email

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center relative overflow-hidden">
      {/* Background decorations */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-10"
        style={{ backgroundImage: 'url(/hero-bg.jpg)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/80 via-[#0a0a0a]/90 to-[#0a0a0a]" />

      {/* Decorative Blur Orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#0ea5e9] rounded-full blur-[160px] opacity-10" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#2563eb] rounded-full blur-[160px] opacity-10" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md mx-4 my-8"
      >
        <div className="text-center mb-8">
          <Link to="/login" className="inline-flex items-center gap-2 text-[#d6cbab] hover:text-[#0ea5e9] text-sm mb-6 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Login
          </Link>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center shadow-lg shadow-[#0ea5e9]/10">
              <Lock className="w-6 h-6 text-[#0a0a0a]" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-[#fffdf5] mb-2 tracking-tight">Reset Password</h1>
          <p className="text-[#d6cbab]/70 text-sm">Enter your new secure password below.</p>
        </div>

        <div className="dark-card p-8 shadow-2xl relative overflow-hidden">
          {isLinkInvalid ? (
            <div className="space-y-6 relative z-10 text-center py-4">
              <div className="flex justify-center">
                <ShieldAlert className="w-16 h-16 text-red-500" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-[#fffdf5]">Invalid Reset Link</h3>
                <p className="text-sm text-[#d6cbab]/70">
                  This reset link is missing required parameters or is invalid. Please request a new link.
                </p>
              </div>
              <Link
                to="/forgot-password"
                className="inline-flex items-center justify-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-bold py-2.5 px-6 rounded-xl text-sm transition-all"
              >
                Request New Link
              </Link>
            </div>
          ) : success ? (
            <div className="space-y-6 relative z-10 text-center py-4">
              <div className="flex justify-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-[#fffdf5]">Password Updated</h3>
                <p className="text-sm text-[#d6cbab]/70">
                  Your password has been successfully updated. Redirecting you to the login page...
                </p>
              </div>
              <div className="w-8 h-8 border-2 border-[#0ea5e9] border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
              <div className="bg-white/5 border border-white/5 rounded-xl p-3 text-xs text-[#d6cbab]/70">
                Resetting password for: <span className="text-[#fffdf5] font-semibold">{email}</span>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#d6cbab]/70 uppercase tracking-wider">New Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#d6cbab]/40">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-sm text-[#fffdf5] placeholder-[#d6cbab]/30 focus:outline-none focus:border-[#0ea5e9] focus:ring-1 focus:ring-[#0ea5e9]/30 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#d6cbab]/40 hover:text-[#fffdf5] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Meter */}
                <PasswordStrengthMeter password={password} onStrengthChange={setIsPasswordStrong} />
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#d6cbab]/70 uppercase tracking-wider">Confirm Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#d6cbab]/40">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-sm text-[#fffdf5] placeholder-[#d6cbab]/30 focus:outline-none focus:border-[#0ea5e9] focus:ring-1 focus:ring-[#0ea5e9]/30 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#d6cbab]/40 hover:text-[#fffdf5] transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match.</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || !isPasswordStrong || password !== confirmPassword}
                className="w-full mt-2 flex items-center justify-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-bold py-3 px-6 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-[#0ea5e9]/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-[#0a0a0a] border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Reset Password'
                )}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  )
}

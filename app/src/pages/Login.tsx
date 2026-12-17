import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { LogIn, ArrowLeft, Eye, EyeOff, Mail, Lock } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { trpc } from '@/providers/trpc'
import { toast } from 'sonner'

export default function Login() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, isAuthenticated, isLoading, refresh } = useAuth()
  const isAdmin = searchParams.get('admin') === '1'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: async (loggedInUser) => {
      toast.success('Logged in successfully.')
      await refresh()

      if (loggedInUser.role === 'admin') {
        navigate('/admin', { replace: true })
      } else {
        navigate('/portal', { replace: true })
      }
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to sign in. Please try again.')
      setSubmitting(false);
    }
  })

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/portal')
      }
    }
  }, [isAuthenticated, user, navigate])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Please fill in all fields.')
      return
    }
    setSubmitting(true)
    loginMutation.mutate({ email, password })
  }
  // google login  
  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google'
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0ea5e9] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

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
          <Link to="/" className="inline-flex items-center gap-2 text-[#d6cbab] hover:text-[#0ea5e9] text-sm mb-6 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center shadow-lg shadow-[#0ea5e9]/10">
              <LogIn className="w-6 h-6 text-[#0a0a0a]" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-[#fffdf5] mb-2 tracking-tight">
            {isAdmin ? 'Admin Portal' : 'Welcome Back'}
          </h1>
          <p className="text-[#d6cbab]/70 text-sm">
            {isAdmin
              ? 'Access the secure administrative console.'
              : 'Sign in to access your client dashboard and services.'}
          </p>
        </div>

        <div className="dark-card p-8 shadow-2xl relative overflow-hidden">
          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#d6cbab]/70 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#d6cbab]/40">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-[#fffdf5] placeholder-[#d6cbab]/30 focus:outline-none focus:border-[#0ea5e9] focus:ring-1 focus:ring-[#0ea5e9]/30 transition-all"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-[#d6cbab]/70 uppercase tracking-wider">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-[#0ea5e9] hover:text-[#2563eb] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#d6cbab]/40">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-3 text-sm text-[#fffdf5] placeholder-[#d6cbab]/30 focus:outline-none focus:border-[#0ea5e9] focus:ring-1 focus:ring-[#0ea5e9]/30 transition-all"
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
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-bold py-3 px-6 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-[#0ea5e9]/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-[#0a0a0a] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative my-6 flex items-center">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink mx-4 text-xs text-[#d6cbab]/40 uppercase tracking-widest">Or</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 text-[#fffdf5] font-semibold py-3 px-6 rounded-xl transition-all duration-300"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.115-5.176 4.115-3.41 0-6.19-2.78-6.19-6.19s2.78-6.19 6.19-6.19c1.61 0 3.01.61 4.07 1.62l3.07-3.07C18.99 2.06 15.74 1 12.24 1c-6.08 0-11 4.92-11 11s4.92 11 11 11c5.73 0 10.51-4 11.23-9.5H12.24z" />
              </svg>
              Continue with Google
            </button>
          </form>
        </div>

        {/* Footer Link to Register */}
        <div className="mt-6 text-center space-y-4">
          <p className="text-sm text-[#d6cbab]/70">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#0ea5e9] hover:text-[#2563eb] font-semibold transition-colors">
              Create Account
            </Link>
          </p>

          <Link
            to={isAdmin ? '/login' : '/login?admin=1'}
            className="inline-block text-[#d6cbab]/50 hover:text-[#0ea5e9] text-xs transition-colors"
          >
            {isAdmin ? 'Login as Client instead' : 'Login as Admin instead'}
          </Link>
        </div>
      </motion.div>
    </div>
  )
}

import { useState } from 'react'
import { motion } from 'framer-motion'
import { KeyRound, ArrowLeft, Mail, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { trpc } from '@/providers/trpc'
import { toast } from 'sonner'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [devLink, setDevLink] = useState<string | undefined>(undefined)

  const forgotPasswordMutation = trpc.auth.forgotPassword.useMutation({
    onSuccess: (data) => {
      setSubmitted(true)
      setSubmitting(false)
      if (data.resetLink) {
        setDevLink(data.resetLink)
      }
      toast.success('Reset link processed!')
    },
    onError: (error) => {
      toast.error(error.message || 'Something went wrong. Please try again.')
      setSubmitting(false)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      toast.error('Please enter your email.')
      return
    }
    setSubmitting(true)
    forgotPasswordMutation.mutate({ email })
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
          <Link to="/login" className="inline-flex items-center gap-2 text-[#d6cbab] hover:text-[#0ea5e9] text-sm mb-6 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Login
          </Link>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center shadow-lg shadow-[#0ea5e9]/10">
              <KeyRound className="w-6 h-6 text-[#0a0a0a]" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-[#fffdf5] mb-2 tracking-tight">Forgot Password</h1>
          <p className="text-[#d6cbab]/70 text-sm">Enter your email and we'll send you a password reset link.</p>
        </div>

        <div className="dark-card p-8 shadow-2xl relative overflow-hidden">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
              {/* Email Address */}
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
                    placeholder="alex@example.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-[#fffdf5] placeholder-[#d6cbab]/30 focus:outline-none focus:border-[#0ea5e9] focus:ring-1 focus:ring-[#0ea5e9]/30 transition-all"
                    required
                  />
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
                  'Send Reset Link'
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6 relative z-10 text-center py-4">
              <div className="flex justify-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 animate-bounce" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-[#fffdf5]">Check Your Inbox</h3>
                <p className="text-sm text-[#d6cbab]/70">
                  If <span className="text-[#fffdf5] font-semibold">{email}</span> matches an account on our platform, a reset link will arrive shortly.
                </p>
              </div>

              {/* Dev Shortcut Link */}
              {devLink && (
                <div className="bg-[#0ea5e9]/5 border border-[#0ea5e9]/20 rounded-xl p-4 text-left space-y-3">
                  <div className="flex gap-2 text-[#0ea5e9] text-xs font-semibold uppercase tracking-wider items-center">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Dev Environment Shortcut</span>
                  </div>
                  <p className="text-xs text-[#d6cbab]/80">
                    A mock password reset token has been generated. Click the button below to test updating the password:
                  </p>
                  <a
                    href={devLink}
                    className="inline-flex w-full items-center justify-center gap-2 bg-[#0ea5e9]/10 hover:bg-[#0ea5e9]/20 border border-[#0ea5e9]/30 text-[#0ea5e9] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors"
                  >
                    <span>Follow Reset Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <button
                onClick={() => {
                  setSubmitted(false)
                  setDevLink(undefined)
                }}
                className="text-xs text-[#d6cbab]/50 hover:text-[#0ea5e9] transition-colors"
              >
                Send link to another email
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

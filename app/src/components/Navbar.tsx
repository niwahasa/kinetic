import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { Menu, X, Shield, User } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { trpc } from '@/providers/trpc'

const navLinks = [
  { label: 'Home', href: '/#hero' },
  { label: 'About', href: '/#about' },
  { label: 'Pathway', href: '/#pathway' },
  { label: 'Services', href: '/#services' },
  { label: 'Partnerships', href: '/#partnerships' },
  { label: 'Work', href: '/#portfolio' },
  { label: 'Gallery', href: '/#gallery' },
  { label: 'Team', href: '/#team' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/#contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const { data: companyName } = trpc.public.settings.get.useQuery({ key: 'company_name' })
  const displayCompanyName = companyName || 'Inskill Business Consultants'


  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location])

  const handleNavClick = (href: string) => {
    if (href.startsWith('/#')) {
      const id = href.replace('/#', '')
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    }
    setMobileOpen(false)
  }

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? 'glass-nav py-3' : 'bg-transparent py-5'
        }`}
      >
        <div className="w-full section-padding flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center">
              <span className="text-white font-bold text-sm">I</span>
            </div>
            <span className="text-[#0f172a] font-semibold text-lg tracking-tight">
              {displayCompanyName === 'Inskill Business Consultants' ? (
                <>
                  Inskill<span className="text-[#0ea5e9]">BC.</span>
                </>
              ) : (
                displayCompanyName
              )}
            </span>
          </Link>

          <div className="hidden xl:flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => handleNavClick(link.href)}
                className="text-[#475569] hover:text-[#0ea5e9] text-sm font-medium transition-colors duration-300"
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="hidden xl:flex items-center gap-4">
            {isAuthenticated && user?.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-2 text-[#475569] hover:text-[#0ea5e9] text-sm font-medium transition-colors"
              >
                <Shield className="w-4 h-4" />
                Admin
              </Link>
            )}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/portal"
                  className="flex items-center gap-2 text-[#475569] hover:text-[#0ea5e9] text-sm font-medium transition-colors"
                >
                  <User className="w-4 h-4" />
                  Portal
                </Link>
                <button
                  onClick={logout}
                  className="btn-outline text-xs py-2 px-4"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="btn-outline text-xs py-2 px-4">
                  Client Portal
                </Link>
                <Link to="/login?admin=1" className="btn-primary text-xs py-2 px-4">
                  Admin Login
                </Link>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden shrink-0 text-[#0f172a]"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xl pt-24 overflow-y-auto"
          >
            <div className="flex flex-col items-center gap-6 p-8">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => handleNavClick(link.href)}
                  className="text-[#0f172a] text-xl font-medium hover:text-[#0ea5e9] transition-colors"
                >
                  {link.label}
                </button>
              ))}
              <div className="flex flex-col items-center gap-4 mt-6 pt-6 border-t border-sky-100 w-full">
                {isAuthenticated ? (
                  <>
                    <Link to="/portal" className="btn-primary w-full text-center">
                      Client Portal
                    </Link>
                    {user?.role === 'admin' && (
                      <Link to="/admin" className="btn-outline w-full text-center">
                        Admin Dashboard
                      </Link>
                    )}
                    <button onClick={logout} className="text-[#475569] hover:text-[#ef4444]">
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="btn-primary w-full text-center">
                      Client Portal
                    </Link>
                    <Link to="/login?admin=1" className="btn-outline w-full text-center">
                      Admin Login
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

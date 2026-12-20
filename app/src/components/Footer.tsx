import { Link } from 'react-router'
import { Mail, Phone, MapPin, Linkedin, Twitter, Github, ArrowUpRight } from 'lucide-react'
import { trpc } from '@/providers/trpc'

const footerLinks = {
  company: [
    { label: 'About Us', href: '/#about' },
    { label: 'Our Team', href: '/#team' },
    { label: 'Careers', href: '#' },
    { label: 'Blog', href: '/blog' },
  ],
  services: [
    { label: 'Quality Readiness', href: '/#services' },
    { label: 'Digital Solutions', href: '/#services' },
    { label: 'MSME Data', href: '/#services' },
    { label: 'Strategic Partnerships', href: '/#partnerships' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Cookie Policy', href: '#' },
  ],
}

export default function Footer() {
  const { data: companyName } = trpc.public.settings.get.useQuery({ key: 'company_name' })
  const { data: companyEmail } = trpc.public.settings.get.useQuery({ key: 'company_email' })
  const { data: companyPhone } = trpc.public.settings.get.useQuery({ key: 'company_phone' })
  const { data: companyAddress } = trpc.public.settings.get.useQuery({ key: 'company_address' })

  const displayCompanyName = !companyName || companyName === 'Inskill Business Consultants'
    ? 'Inskill Business Consultancy'
    : companyName

  return (
    <footer className="relative bg-slate-50 border-t border-sky-100">
      <div className="section-padding py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center">
                <span className="text-white font-bold text-sm">I</span>
              </div>
              <span className="text-[#0f172a] font-semibold text-lg">
                {displayCompanyName === 'Inskill Business Consultancy' ? (
                  <>
                    Inskill<span className="text-[#0ea5e9]">BC.</span>
                  </>
                ) : (
                  displayCompanyName
                )}
              </span>
            </div>
            <p className="text-[#475569] text-sm leading-relaxed mb-6">
              Training and empowering refugees in refugee-hosting communities and urban settlements through Quality Readiness, AI-powered Digital Solutions, and MSME Data.
            </p>
            <div className="flex items-center gap-3">
              <a href="\#'" className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-[#475569] hover:bg-[#0ea5e9]/10 hover:text-[#0ea5e9] transition-all">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="\#'" className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-[#475569] hover:bg-[#0ea5e9]/10 hover:text-[#0ea5e9] transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="\#'" className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-[#475569] hover:bg-[#0ea5e9]/10 hover:text-[#0ea5e9] transition-all">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-[#0f172a] font-semibold text-sm mb-6 uppercase tracking-wider">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-[#475569] hover:text-[#0ea5e9] text-sm transition-colors flex items-center gap-1 group">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[#0f172a] font-semibold text-sm mb-6 uppercase tracking-wider">Services</h4>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-[#475569] hover:text-[#0ea5e9] text-sm transition-colors flex items-center gap-1 group">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[#0f172a] font-semibold text-sm mb-6 uppercase tracking-wider">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0ea5e9] mt-0.5 shrink-0" />
                <span className="text-[#475569] text-sm">{companyAddress || 'Plot 42, Kampala Road, Kampala, Uganda'}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#0ea5e9] shrink-0" />
                <span className="text-[#475569] text-sm">{companyEmail || 'info@inskillconsultants.com'}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#0ea5e9] shrink-0" />
                <span className="text-[#475569] text-sm">{companyPhone || '+256 700 123 456'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-sky-100 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#64748b] text-xs">
            &copy; {new Date().getFullYear()} {displayCompanyName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {footerLinks.legal.map((link) => (
              <Link key={link.label} to={link.href} className="text-[#64748b] hover:text-[#0f172a] text-xs transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

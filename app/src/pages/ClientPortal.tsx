import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, FileText, Ticket, FolderKanban,
  FileArchive, User, Bell, LogOut, ChevronRight,
  Download, Clock, AlertCircle, CheckCircle,
  Plus, X, Send, Star,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { trpc } from '@/providers/trpc'
import { toast } from 'sonner'

type Tab = 'dashboard' | 'invoices' | 'tickets' | 'projects' | 'files' | 'testimonials' | 'profile'

const sidebarItems: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'tickets', label: 'Support Tickets', icon: Ticket },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'files', label: 'Files', icon: FileArchive },
  { id: 'testimonials', label: 'Testimonials', icon: Star },
  { id: 'profile', label: 'Profile', icon: User },
]

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-500',
  paid: 'bg-green-500/10 text-green-500',
  overdue: 'bg-red-500/10 text-red-500',
  cancelled: 'bg-gray-500/10 text-gray-500',
  open: 'bg-blue-500/10 text-blue-500',
  in_progress: 'bg-yellow-500/10 text-yellow-500',
  resolved: 'bg-green-500/10 text-green-500',
  closed: 'bg-gray-500/10 text-gray-500',
}

export default function ClientPortal() {
  const { user, isAuthenticated, isLoading, logout } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: '/login',
  })
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [ticketForm, setTicketForm] = useState<{ title: string; description: string; priority: 'low' | 'medium' | 'high' | 'urgent' }>({
    title: '',
    description: '',
    priority: 'medium'
  })
  const [showTicketForm, setShowTicketForm] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<number | null>(null)
  const [replyText, setReplyText] = useState('')
  const [testimonialForm, setTestimonialForm] = useState({
    position: '',
    company: '',
    avatar: '',
    content: '',
    rating: 5,
  })

  const { data: clientProfile } = trpc.clientPortal.getProfile.useQuery(undefined, { enabled: isAuthenticated })
  const { data: invoices } = trpc.clientPortal.invoices.list.useQuery(undefined, { enabled: isAuthenticated })
  const { data: tickets } = trpc.clientPortal.tickets.list.useQuery(undefined, { enabled: isAuthenticated })
  const { data: projects } = trpc.clientPortal.projects.list.useQuery(undefined, { enabled: isAuthenticated })
  const { data: filesList } = trpc.clientPortal.files.list.useQuery(undefined, { enabled: isAuthenticated })
  const { data: testimonialHistory } = trpc.clientPortal.testimonials.listMine.useQuery(undefined, {
    enabled: isAuthenticated && activeTab === 'testimonials',
  })
  const { data: ticketDetail } = trpc.clientPortal.tickets.getById.useQuery(
    { id: selectedTicket! },
    { enabled: !!selectedTicket }
  )
  const utils = trpc.useUtils()

  const createTicket = trpc.clientPortal.tickets.create.useMutation({
    onSuccess: () => {
      toast.success('Ticket created successfully.')
      setShowTicketForm(false)
      setTicketForm({ title: '', description: '', priority: 'medium' })
      utils.clientPortal.tickets.list.invalidate()
    },
  })

  const addReply = trpc.clientPortal.tickets.addReply.useMutation({
    onSuccess: () => {
      toast.success('Reply added.')
      setReplyText('')
      utils.clientPortal.tickets.getById.invalidate({ id: selectedTicket! })
    },
  })

  const updateProfile = trpc.clientPortal.updateProfile.useMutation({
    onSuccess: () => {
      toast.success('Profile updated.')
      utils.clientPortal.getProfile.invalidate()
    },
  })

  const submitTestimonial = trpc.clientPortal.testimonials.submit.useMutation({
    onSuccess: () => {
      toast.success('Testimonial posted to the website.')
      setTestimonialForm({
        position: '',
        company: clientProfile?.companyName || '',
        avatar: user?.avatar || '',
        content: '',
        rating: 5,
      })
      utils.clientPortal.testimonials.listMine.invalidate()
      utils.public.testimonials.list.invalidate()
    },
    onError: (e) => toast.error(e.message),
  })

  const [profileForm, setProfileForm] = useState({
    companyName: clientProfile?.companyName || '',
    phone: clientProfile?.phone || '',
    address: clientProfile?.address || '',
  })

  useEffect(() => {
    setTestimonialForm((current) => ({
      ...current,
      company: current.company || clientProfile?.companyName || '',
      avatar: current.avatar || user?.avatar || '',
    }))
  }, [clientProfile?.companyName, user?.avatar])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-[#0ea5e9] border-t-transparent rounded-full animate-spin" />
          <p className="text-[#d6cbab]/60 text-sm">Loading your portal...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  const totalInvoices = invoices?.length || 0
  const paidInvoices = invoices?.filter((i) => i.status === 'paid').length || 0
  const openTickets = tickets?.filter((t) => t.status === 'open').length || 0
  const activeProjects = projects?.filter((p) => p.status === 'in_progress').length || 0

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Invoices', value: totalInvoices, icon: FileText, color: 'text-[#0ea5e9]' },
                { label: 'Paid Invoices', value: paidInvoices, icon: CheckCircle, color: 'text-green-500' },
                { label: 'Open Tickets', value: openTickets, icon: Ticket, color: 'text-blue-500' },
                { label: 'Active Projects', value: activeProjects, icon: FolderKanban, color: 'text-purple-500' },
              ].map((stat) => (
                <div key={stat.label} className="dark-card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                    <ChevronRight className="w-4 h-4 text-[#d6cbab]/30" />
                  </div>
                  <p className="text-2xl font-bold text-[#fffdf5]">{stat.value}</p>
                  <p className="text-[#d6cbab]/60 text-sm">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="dark-card p-6">
                <h3 className="text-[#fffdf5] font-semibold mb-4">Recent Invoices</h3>
                {invoices && invoices.length > 0 ? (
                  <div className="space-y-3">
                    {invoices.slice(0, 5).map((inv) => (
                      <div key={inv.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                        <div>
                          <p className="text-[#fffdf5] text-sm font-medium">{inv.invoiceNumber}</p>
                          <p className="text-[#d6cbab]/50 text-xs">{inv.description || 'Invoice'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[#fffdf5] text-sm font-semibold">${Number(inv.amount).toFixed(2)}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[inv.status || 'pending']}`}>
                            {inv.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#d6cbab]/40 text-sm text-center py-8">No invoices yet</p>
                )}
              </div>

              <div className="dark-card p-6">
                <h3 className="text-[#fffdf5] font-semibold mb-4">Recent Tickets</h3>
                {tickets && tickets.length > 0 ? (
                  <div className="space-y-3">
                    {tickets.slice(0, 5).map((ticket) => (
                      <div
                        key={ticket.id}
                        className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 cursor-pointer hover:bg-white/5 rounded-lg px-2 transition-colors"
                        onClick={() => { setActiveTab('tickets'); setSelectedTicket(ticket.id) }}
                      >
                        <div>
                          <p className="text-[#fffdf5] text-sm font-medium">{ticket.title}</p>
                          <p className="text-[#d6cbab]/50 text-xs">{ticket.description?.slice(0, 50)}...</p>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[ticket.status || 'open']}`}>
                          {ticket.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#d6cbab]/40 text-sm text-center py-8">No tickets yet</p>
                )}
              </div>
            </div>
          </div>
        )

      case 'invoices':
        return (
          <div className="dark-card p-6">
            <h3 className="text-[#fffdf5] font-semibold mb-6">Invoices</h3>
            {invoices && invoices.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px]">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left text-[#d6cbab]/60 text-sm font-medium pb-3 pr-4">Invoice #</th>
                      <th className="text-left text-[#d6cbab]/60 text-sm font-medium pb-3 pr-4">Description</th>
                      <th className="text-left text-[#d6cbab]/60 text-sm font-medium pb-3 pr-4">Amount</th>
                      <th className="text-left text-[#d6cbab]/60 text-sm font-medium pb-3 pr-4">Status</th>
                      <th className="text-left text-[#d6cbab]/60 text-sm font-medium pb-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={inv.id} className="border-b border-white/5 last:border-0">
                        <td className="py-3 pr-4 text-[#fffdf5] text-sm">{inv.invoiceNumber}</td>
                        <td className="py-3 pr-4 text-[#d6cbab]/70 text-sm">{inv.description || '-'}</td>
                        <td className="py-3 pr-4 text-[#fffdf5] text-sm font-medium">${Number(inv.amount).toFixed(2)}</td>
                        <td className="py-3 pr-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[inv.status || 'pending']}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-3 text-[#d6cbab]/50 text-sm">
                          {inv.createdAt ? new Date(inv.createdAt).toLocaleDateString() : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-[#d6cbab]/40 text-sm text-center py-8">No invoices found</p>
            )}
          </div>
        )

      case 'tickets':
        if (selectedTicket && ticketDetail) {
          return (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="text-[#d6cbab] hover:text-[#0ea5e9] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <h3 className="text-[#fffdf5] font-semibold">{ticketDetail.title}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[ticketDetail.status || 'open']}`}>
                  {ticketDetail.status}
                </span>
              </div>
              <div className="dark-card p-6">
                <p className="text-[#d6cbab] text-sm mb-4">{ticketDetail.description}</p>
                <div className="flex items-center gap-4 text-xs text-[#d6cbab]/50">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {ticketDetail.createdAt ? new Date(ticketDetail.createdAt).toLocaleDateString() : ''}
                  </span>
                  <span className="flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {ticketDetail.priority}
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-[#fffdf5] font-medium text-sm">Replies</h4>
                {ticketDetail.replies && ticketDetail.replies.length > 0 ? (
                  ticketDetail.replies.map((reply) => (
                    <div key={reply.id} className={`dark-card p-4 ${reply.isStaff ? 'border-l-2 border-[#0ea5e9]' : ''}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${reply.isStaff ? 'bg-[#0ea5e9]/10 text-[#0ea5e9]' : 'bg-white/5 text-[#d6cbab]'}`}>
                          {reply.isStaff ? 'Staff' : 'You'}
                        </span>
                        <span className="text-[#d6cbab]/40 text-xs">
                          {reply.createdAt ? new Date(reply.createdAt).toLocaleDateString() : ''}
                        </span>
                      </div>
                      <p className="text-[#d6cbab] text-sm">{reply.message}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-[#d6cbab]/40 text-sm text-center py-4">No replies yet</p>
                )}
              </div>
              <div className="dark-card p-4">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] placeholder:text-[#d6cbab]/30 focus:outline-none focus:border-[#0ea5e9]/50 text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && replyText.trim()) {
                        addReply.mutate({ ticketId: selectedTicket, message: replyText })
                      }
                    }}
                  />
                  <button
                    onClick={() => replyText.trim() && addReply.mutate({ ticketId: selectedTicket, message: replyText })}
                    className="w-9 h-9 rounded-lg bg-[#0ea5e9] flex items-center justify-center text-[#0a0a0a] hover:bg-[#0ea5e9]/90 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )
        }

        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[#fffdf5] font-semibold">Support Tickets</h3>
              <button
                onClick={() => setShowTicketForm(!showTicketForm)}
                className="btn-primary text-xs py-2 px-4 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                New Ticket
              </button>
            </div>

            {showTicketForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="dark-card p-6"
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-[#d6cbab] text-sm mb-2">Title *</label>
                    <input
                      type="text"
                      value={ticketForm.title}
                      onChange={(e) => setTicketForm((p) => ({ ...p, title: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] focus:outline-none focus:border-[#0ea5e9]/50 text-sm"
                      placeholder="Brief description of the issue"
                    />
                  </div>
                  <div>
                    <label className="block text-[#d6cbab] text-sm mb-2">Description</label>
                    <textarea
                      value={ticketForm.description}
                      onChange={(e) => setTicketForm((p) => ({ ...p, description: e.target.value }))}
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] focus:outline-none focus:border-[#0ea5e9]/50 text-sm resize-none"
                      placeholder="Detailed description..."
                    />
                  </div>
                  <div>
                    <label className="block text-[#d6cbab] text-sm mb-2">Priority</label>
                    <select
                      value={ticketForm.priority}
                      onChange={(e) => setTicketForm((p) => ({ ...p, priority: e.target.value as 'low' | 'medium' | 'high' | 'urgent' }))}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] focus:outline-none focus:border-[#0ea5e9]/50 text-sm"
                    >
                      <option value="low" className="bg-[#141414]">Low</option>
                      <option value="medium" className="bg-[#141414]">Medium</option>
                      <option value="high" className="bg-[#141414]">High</option>
                      <option value="urgent" className="bg-[#141414]">Urgent</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        if (ticketForm.title) {
                          createTicket.mutate(ticketForm)
                        }
                      }}
                      className="btn-primary text-xs py-2 px-4"
                    >
                      Create Ticket
                    </button>
                    <button
                      onClick={() => setShowTicketForm(false)}
                      className="text-[#d6cbab] hover:text-[#fffdf5] text-sm transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="dark-card p-6">
              {tickets && tickets.length > 0 ? (
                <div className="space-y-3">
                  {tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between py-3 px-3 hover:bg-white/5 rounded-lg cursor-pointer transition-colors"
                      onClick={() => setSelectedTicket(ticket.id)}
                    >
                      <div className="flex items-center gap-3">
                        <Ticket className="w-5 h-5 text-[#d6cbab]/40" />
                        <div>
                          <p className="text-[#fffdf5] text-sm font-medium">{ticket.title}</p>
                          <p className="text-[#d6cbab]/50 text-xs">{ticket.description?.slice(0, 50)}...</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[ticket.status || 'open']}`}>
                          {ticket.status}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#d6cbab]/30" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[#d6cbab]/40 text-sm text-center py-8">No tickets found. Create your first ticket.</p>
              )}
            </div>
          </div>
        )

      case 'projects':
        return (
          <div className="space-y-6">
            <h3 className="text-[#fffdf5] font-semibold">Projects</h3>
            {projects && projects.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {projects.map((project) => (
                  <div key={project.id} className="dark-card p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-[#fffdf5] font-semibold">{project.title}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[project.status || 'pending']}`}>
                        {project.status}
                      </span>
                    </div>
                    <p className="text-[#d6cbab]/60 text-sm mb-4">{project.description || 'No description'}</p>
                    <div className="mb-2">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[#d6cbab]/60">Progress</span>
                        <span className="text-[#0ea5e9]">{project.progress || 0}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] rounded-full transition-all"
                          style={{ width: `${project.progress || 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="dark-card p-6 text-center">
                <FolderKanban className="w-12 h-12 text-[#d6cbab]/20 mx-auto mb-3" />
                <p className="text-[#d6cbab]/40 text-sm">No active projects</p>
              </div>
            )}
          </div>
        )

      case 'files':
        return (
          <div className="space-y-6">
            <h3 className="text-[#fffdf5] font-semibold">Files</h3>
            {filesList && filesList.length > 0 ? (
              <div className="dark-card divide-y divide-white/5">
                {filesList.map((file) => (
                  <div key={file.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <FileArchive className="w-5 h-5 text-[#0ea5e9]" />
                      <div>
                        <p className="text-[#fffdf5] text-sm">{file.name}</p>
                        <p className="text-[#d6cbab]/50 text-xs">
                          {file.size ? `${(file.size / 1024).toFixed(1)} KB` : '-'} • {file.mimeType || 'Unknown'}
                        </p>
                      </div>
                    </div>
                    <button className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#d6cbab] hover:bg-[#0ea5e9]/20 hover:text-[#0ea5e9] transition-all">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="dark-card p-6 text-center">
                <FileArchive className="w-12 h-12 text-[#d6cbab]/20 mx-auto mb-3" />
                <p className="text-[#d6cbab]/40 text-sm">No files available</p>
              </div>
            )}
          </div>
        )

      case 'testimonials':
        return (
          <div className="max-w-5xl space-y-6">
            <div>
              <h3 className="text-[#fffdf5] font-semibold">Testimonials</h3>
              <p className="text-[#d6cbab]/60 text-sm mt-1">
                Share your experience and review your previous posts.
              </p>
            </div>
            <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] gap-6">
              <div className="dark-card p-6 space-y-5">
                <h4 className="text-[#fffdf5] font-medium">Post a Testimonial</h4>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#d6cbab] text-sm mb-2">Position / Title</label>
                    <input
                      type="text"
                      value={testimonialForm.position}
                      onChange={(e) => setTestimonialForm((p) => ({ ...p, position: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] focus:outline-none focus:border-[#0ea5e9]/50 text-sm"
                      placeholder="Founder, Manager..."
                    />
                  </div>
                  <div>
                    <label className="block text-[#d6cbab] text-sm mb-2">Company</label>
                    <input
                      type="text"
                      value={testimonialForm.company}
                      onChange={(e) => setTestimonialForm((p) => ({ ...p, company: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] focus:outline-none focus:border-[#0ea5e9]/50 text-sm"
                      placeholder={clientProfile?.companyName || 'Company name'}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#d6cbab] text-sm mb-2">Profile Image URL</label>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-white/5 overflow-hidden shrink-0 flex items-center justify-center text-[#d6cbab] text-sm font-semibold">
                      {testimonialForm.avatar ? (
                        <img
                          src={testimonialForm.avatar}
                          alt={user?.name || 'Profile'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        user?.name?.charAt(0) || 'U'
                      )}
                    </div>
                    <input
                      type="url"
                      value={testimonialForm.avatar}
                      onChange={(e) => setTestimonialForm((p) => ({ ...p, avatar: e.target.value }))}
                      className="min-w-0 flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] focus:outline-none focus:border-[#0ea5e9]/50 text-sm"
                      placeholder="https://example.com/profile.jpg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#d6cbab] text-sm mb-2">Rating</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setTestimonialForm((p) => ({ ...p, rating }))}
                        className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-[#0ea5e9]/10 transition-colors"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            rating <= testimonialForm.rating
                              ? 'fill-[#0ea5e9] text-[#0ea5e9]'
                              : 'text-[#d6cbab]/30'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[#d6cbab] text-sm mb-2">Testimonial *</label>
                  <textarea
                    value={testimonialForm.content}
                    onChange={(e) => setTestimonialForm((p) => ({ ...p, content: e.target.value }))}
                    rows={6}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-[#fffdf5] placeholder:text-[#d6cbab]/30 focus:outline-none focus:border-[#0ea5e9]/50 text-sm resize-none"
                    placeholder="Tell others what it was like working with us..."
                  />
                </div>
                <button
                  onClick={() => {
                    if (testimonialForm.content.trim().length < 10) {
                      toast.error('Please write at least 10 characters.')
                      return
                    }
                    submitTestimonial.mutate({
                      ...testimonialForm,
                      position: testimonialForm.position || undefined,
                      company: testimonialForm.company || clientProfile?.companyName || undefined,
                      avatar: testimonialForm.avatar || undefined,
                    })
                  }}
                  disabled={submitTestimonial.isPending}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {submitTestimonial.isPending ? 'Posting...' : 'Post Testimonial'}
                </button>
              </div>

              <div className="dark-card p-6">
                <h4 className="text-[#fffdf5] font-medium mb-4">Posted History</h4>
                {testimonialHistory && testimonialHistory.length > 0 ? (
                  <div className="space-y-4">
                    {testimonialHistory.map((testimonial) => (
                      <div key={testimonial.id} className="border-b border-white/5 last:border-0 pb-4 last:pb-0">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-white/5 overflow-hidden shrink-0 flex items-center justify-center text-[#d6cbab] text-sm font-semibold">
                            {testimonial.avatar ? (
                              <img
                                src={testimonial.avatar}
                                alt={testimonial.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              testimonial.name.charAt(0)
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-3 mb-1">
                              <p className="text-[#fffdf5] text-sm font-medium truncate">{testimonial.name}</p>
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                                  testimonial.isActive
                                    ? 'bg-green-500/10 text-green-400'
                                    : 'bg-gray-500/10 text-gray-400'
                                }`}
                              >
                                {testimonial.isActive ? 'Live' : 'Hidden'}
                              </span>
                            </div>
                            <p className="text-[#d6cbab]/50 text-xs mb-2">
                              {testimonial.createdAt ? new Date(testimonial.createdAt).toLocaleDateString() : ''}
                            </p>
                            <p className="text-[#d6cbab]/70 text-sm leading-relaxed">{testimonial.content}</p>
                            <div className="flex items-center gap-1 mt-2">
                              {Array.from({ length: testimonial.rating || 5 }).map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 fill-[#0ea5e9] text-[#0ea5e9]" />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Star className="w-10 h-10 text-[#d6cbab]/20 mx-auto mb-3" />
                    <p className="text-[#d6cbab]/40 text-sm">No testimonials posted yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )

      case 'profile':
        return (
          <div className="max-w-lg">
            <h3 className="text-[#fffdf5] font-semibold mb-6">Profile</h3>
            <div className="dark-card p-6 space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center text-[#0a0a0a] text-2xl font-bold">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="text-[#fffdf5] font-semibold">{user?.name || 'User'}</p>
                  <p className="text-[#d6cbab]/60 text-sm">{user?.email || ''}</p>
                </div>
              </div>
              <div>
                <label className="block text-[#d6cbab] text-sm mb-2">Company Name</label>
                <input
                  type="text"
                  value={profileForm.companyName}
                  onChange={(e) => setProfileForm((p) => ({ ...p, companyName: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] focus:outline-none focus:border-[#0ea5e9]/50 text-sm"
                  placeholder="Your company"
                />
              </div>
              <div>
                <label className="block text-[#d6cbab] text-sm mb-2">Phone</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] focus:outline-none focus:border-[#0ea5e9]/50 text-sm"
                  placeholder="+256 700 000 000"
                />
              </div>
              <div>
                <label className="block text-[#d6cbab] text-sm mb-2">Address</label>
                <textarea
                  value={profileForm.address}
                  onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[#fffdf5] focus:outline-none focus:border-[#0ea5e9]/50 text-sm resize-none"
                  placeholder="Your address"
                />
              </div>
              <button
                onClick={() => updateProfile.mutate(profileForm)}
                className="btn-primary w-full"
              >
                Update Profile
              </button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex min-w-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 dark-sidebar fixed h-full">
        <div className="p-6 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center">
            <span className="text-[#0a0a0a] font-bold text-sm">I</span>
          </div>
          <span className="text-[#fffdf5] font-semibold">Client Portal</span>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setSelectedTicket(null) }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.id
                  ? 'bg-[#0ea5e9]/10 text-[#0ea5e9]'
                  : 'text-[#d6cbab] hover:bg-white/5 hover:text-[#fffdf5]'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5">
          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#d6cbab] hover:bg-red-500/10 hover:text-red-400 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 dark-nav px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center">
            <span className="text-[#0a0a0a] font-bold text-xs">I</span>
          </div>
          <span className="text-[#fffdf5] font-semibold text-sm">Client Portal</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-[#fffdf5]">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-[#0a0a0a]/95 backdrop-blur-xl pt-16 overflow-y-auto">
          <nav className="p-4 space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); setSelectedTicket(null) }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? 'bg-[#0ea5e9]/10 text-[#0ea5e9]'
                    : 'text-[#d6cbab] hover:bg-white/5'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
            <button
              onClick={() => logout()}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 lg:ml-64 pt-16 lg:pt-0 overflow-x-hidden">
        <div className="w-full p-4 lg:p-8 max-w-6xl">
          <div className="flex items-start justify-between gap-3 mb-8">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-[#fffdf5] break-words">
                Welcome back, {user?.name?.split(' ')[0] || 'Client'}
              </h1>
              <p className="text-[#d6cbab]/60 text-sm mt-1">Here's what's happening with your account</p>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-[#d6cbab] hover:bg-[#0ea5e9]/10 hover:text-[#0ea5e9] transition-all relative">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#0ea5e9] rounded-full" />
              </button>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center text-[#0a0a0a] text-sm font-bold">
                {user?.name?.charAt(0) || 'U'}
              </div>
            </div>
          </div>
          {renderContent()}
        </div>
      </main>
    </div>
  )
}

function Menu(props: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  )
}

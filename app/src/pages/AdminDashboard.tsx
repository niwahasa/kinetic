import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Users, MessageSquare,
  Settings, LogOut, Shield, BarChart3, Briefcase,
  Star, BookOpen, Code, Ticket,
  TrendingUp, Trash2, CheckCircle, Plus, Pencil, Save, X,
  Image as ImageIcon,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { trpc } from '@/providers/trpc'
import { toast } from 'sonner'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Line, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
)

type Tab = 'dashboard' | 'users' | 'contacts' | 'tickets' | 'services' | 'portfolio' | 'gallery' | 'testimonials' | 'blog' | 'settings'

const sidebarItems: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users & Clients', icon: Users },
  { id: 'contacts', label: 'Messages', icon: MessageSquare },
  { id: 'tickets', label: 'Support Tickets', icon: Ticket },
  { id: 'services', label: 'Services', icon: Code },
  { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
  { id: 'gallery', label: 'Photo Gallery', icon: ImageIcon },
  { id: 'testimonials', label: 'Testimonials', icon: Star },
  { id: 'blog', label: 'Blog Posts', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-500',
  paid: 'bg-green-500/10 text-green-500',
  overdue: 'bg-red-500/10 text-red-500',
  open: 'bg-blue-500/10 text-blue-500',
  in_progress: 'bg-yellow-500/10 text-yellow-500',
  resolved: 'bg-green-500/10 text-green-500',
  closed: 'bg-gray-500/10 text-gray-500',
  user: 'bg-blue-500/10 text-blue-500',
  admin: 'bg-purple-500/10 text-purple-500',
  active: 'bg-green-500/10 text-green-500',
  inactive: 'bg-gray-500/10 text-gray-500',
  true: 'bg-green-500/10 text-green-500',
  false: 'bg-red-500/10 text-red-500',
}

// ── Reusable modal styles ──────────────────────────────────────
const modalOverlayCls = 'fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4'
const modalCls = 'bg-[#111111] border border-white/10 rounded-2xl p-4 sm:p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto'
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#fffdf5] placeholder-[#d6cbab]/30 focus:outline-none focus:border-[#0ea5e9]/50 focus:ring-1 focus:ring-[#0ea5e9]/20 transition-all'
const labelCls = 'block text-xs font-semibold text-[#d6cbab]/70 uppercase tracking-wider mb-1.5'

// ── Service Dialog ─────────────────────────────────────────────
type ServiceItem = { id: number; title: string; slug: string; description?: string | null; icon?: string | null; features?: unknown; order?: number | null; isActive?: boolean | null }
function ServiceDialog({ item, onClose }: { item: ServiceItem | null; onClose: () => void }) {
  const utils = trpc.useUtils()
  const [title, setTitle] = useState(item?.title ?? '')
  const [slug, setSlug] = useState(item?.slug ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [icon, setIcon] = useState(item?.icon ?? '')
  const [features, setFeatures] = useState(
    item?.features ? (Array.isArray(item.features) ? (item.features as string[]).join('\n') : String(item.features)) : ''
  )
  const [order, setOrder] = useState(String(item?.order ?? '0'))
  const [isActive, setIsActive] = useState(item?.isActive ?? true)

  const createMutation = trpc.admin.services.create.useMutation({
    onSuccess: () => {
      toast.success('Service created.')
      utils.admin.services.list.invalidate()
      utils.public.services.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })
  const updateMutation = trpc.admin.services.update.useMutation({
    onSuccess: () => {
      toast.success('Service updated.')
      utils.admin.services.list.invalidate()
      utils.public.services.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const featuresList = features.split('\n').map(f => f.trim()).filter(Boolean)
    if (item) {
      updateMutation.mutate({ id: item.id, title, slug, description, icon, features: featuresList, order: Number(order), isActive })
    } else {
      createMutation.mutate({ title, slug, description, icon, features: featuresList, order: Number(order) })
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className={modalOverlayCls} onClick={onClose}>
      <div className={modalCls} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-[#fffdf5]">{item ? 'Edit Service' : 'Add Service'}</h2>
          <button onClick={onClose} className="text-[#d6cbab]/50 hover:text-[#fffdf5] transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>Title *</label>
            <input className={inputCls} value={title} onChange={e => setTitle(e.target.value)} placeholder="Service title" required />
          </div>
          <div>
            <label className={labelCls}>Slug *</label>
            <input className={inputCls} value={slug} onChange={e => setSlug(e.target.value)} placeholder="url-friendly-slug" required />
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea className={inputCls + ' resize-none'} rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Service description..." />
          </div>
          <div>
            <label className={labelCls}>Icon (lucide name)</label>
            <input className={inputCls} value={icon} onChange={e => setIcon(e.target.value)} placeholder="e.g. brain, laptop, bar-chart" />
          </div>
          <div>
            <label className={labelCls}>Features (one per line)</label>
            <textarea className={inputCls + ' resize-none'} rows={4} value={features} onChange={e => setFeatures(e.target.value)} placeholder="Feature one&#10;Feature two&#10;Feature three" />
          </div>
          <div>
            <label className={labelCls}>Order</label>
            <input className={inputCls} type="number" value={order} onChange={e => setOrder(e.target.value)} placeholder="0" />
          </div>
          {item && (
            <div className="flex items-center gap-3">
              <input type="checkbox" id="isActive" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="w-4 h-4 rounded" />
              <label htmlFor="isActive" className="text-sm text-[#d6cbab]">Active (visible on website)</label>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-[#d6cbab] hover:bg-white/5 text-sm transition-all">Cancel</button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-bold py-2.5 px-4 rounded-xl text-sm transition-all disabled:opacity-50">
              <Save className="w-4 h-4" />{isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Portfolio Dialog ────────────────────────────────────────────
type PortfolioItem = { id: number; title: string; slug: string; category: string; description?: string | null; image?: string | null; technologies?: unknown; clientName?: string | null; isFeatured?: boolean | null }
function PortfolioDialog({ item, onClose }: { item: PortfolioItem | null; onClose: () => void }) {
  const utils = trpc.useUtils()
  const [title, setTitle] = useState(item?.title ?? '')
  const [slug, setSlug] = useState(item?.slug ?? '')
  const [category, setCategory] = useState(item?.category ?? 'web')
  const [description, setDescription] = useState(item?.description ?? '')
  const [image, setImage] = useState(item?.image ?? '')
  const [technologies, setTechnologies] = useState(
    item?.technologies ? (Array.isArray(item.technologies) ? (item.technologies as string[]).join(', ') : String(item.technologies)) : ''
  )
  const [clientName, setClientName] = useState(item?.clientName ?? '')
  const [isFeatured, setIsFeatured] = useState(item?.isFeatured ?? false)

  const createMutation = trpc.admin.portfolio.create.useMutation({
    onSuccess: () => {
      toast.success('Portfolio item created.')
      utils.admin.portfolio.list.invalidate()
      utils.public.portfolio.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })
  const updateMutation = trpc.admin.portfolio.update.useMutation({
    onSuccess: () => {
      toast.success('Portfolio item updated.')
      utils.admin.portfolio.list.invalidate()
      utils.public.portfolio.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const techList = technologies.split(',').map(t => t.trim()).filter(Boolean)
    const cat = category as 'web' | 'mobile' | 'ai' | 'networking' | 'security'
    if (item) {
      updateMutation.mutate({ id: item.id, title, slug, category: cat, description, image, technologies: techList, clientName, isFeatured })
    } else {
      createMutation.mutate({ title, slug, category: cat, description, image, technologies: techList, clientName, isFeatured })
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className={modalOverlayCls} onClick={onClose}>
      <div className={modalCls} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-[#fffdf5]">{item ? 'Edit Portfolio Item' : 'Add Portfolio Item'}</h2>
          <button onClick={onClose} className="text-[#d6cbab]/50 hover:text-[#fffdf5] transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>Title *</label>
            <input className={inputCls} value={title} onChange={e => setTitle(e.target.value)} placeholder="Project title" required />
          </div>
          <div>
            <label className={labelCls}>Slug *</label>
            <input className={inputCls} value={slug} onChange={e => setSlug(e.target.value)} placeholder="project-slug" required />
          </div>
          <div>
            <label className={labelCls}>Category *</label>
            <select className={inputCls} value={category} onChange={e => setCategory(e.target.value)} required>
              <option value="web">Web</option>
              <option value="mobile">Mobile</option>
              <option value="ai">AI</option>
              <option value="networking">Networking</option>
              <option value="security">Security</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea className={inputCls + ' resize-none'} rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Project description..." />
          </div>
          <div>
            <label className={labelCls}>Image URL</label>
            <input className={inputCls} value={image} onChange={e => setImage(e.target.value)} placeholder="https://..." />
          </div>
          <div>
            <label className={labelCls}>Technologies (comma-separated)</label>
            <input className={inputCls} value={technologies} onChange={e => setTechnologies(e.target.value)} placeholder="React, Node.js, PostgreSQL" />
          </div>
          <div>
            <label className={labelCls}>Client Name</label>
            <input className={inputCls} value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Client company name" />
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="isFeatured" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} className="w-4 h-4 rounded" />
            <label htmlFor="isFeatured" className="text-sm text-[#d6cbab]">Featured project</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-[#d6cbab] hover:bg-white/5 text-sm transition-all">Cancel</button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-bold py-2.5 px-4 rounded-xl text-sm transition-all disabled:opacity-50">
              <Save className="w-4 h-4" />{isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Gallery Dialog ─────────────────────────────────────────────
type GalleryItem = { id: number; title: string; description?: string | null; category?: string | null; image?: string | null; order?: number | null; isActive?: boolean | null }

const galleryCategories = ['Training', 'Events', 'Activities', 'Community', 'Other']

// Resize an uploaded photo in the browser (max 1600px side, JPEG) so the
// stored data URL stays small enough to save and serve from the database.
async function fileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const maxSide = 1600
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not process the selected photo.')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.82)
}

function GalleryDialog({ item, onClose }: { item: GalleryItem | null; onClose: () => void }) {
  const utils = trpc.useUtils()
  const [title, setTitle] = useState(item?.title ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [category, setCategory] = useState(item?.category ?? 'Training')
  const [image, setImage] = useState(item?.image ?? '')
  const [isActive, setIsActive] = useState(item?.isActive ?? true)
  const [uploading, setUploading] = useState(false)

  const createMutation = trpc.admin.gallery.create.useMutation({
    onSuccess: () => {
      toast.success('Photo added to the gallery.')
      utils.admin.gallery.list.invalidate()
      utils.public.gallery.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })
  const updateMutation = trpc.admin.gallery.update.useMutation({
    onSuccess: () => {
      toast.success('Photo updated.')
      utils.admin.gallery.list.invalidate()
      utils.public.gallery.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.')
      return
    }
    setUploading(true)
    try {
      setImage(await fileToDataUrl(file))
    } catch {
      toast.error('Could not process that photo. Please try another image.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!image.trim()) {
      toast.error('Upload a photo or paste an image URL first.')
      return
    }
    if (item) {
      updateMutation.mutate({ id: item.id, title, description, category, image, isActive })
    } else {
      createMutation.mutate({ title, description, category, image, isActive })
    }
  }

  const isPending = uploading || createMutation.isPending || updateMutation.isPending

  return (
    <div className={modalOverlayCls} onClick={onClose}>
      <div className={modalCls} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-[#fffdf5]">{item ? 'Edit Photo' : 'Add Photo'}</h2>
          <button onClick={onClose} className="text-[#d6cbab]/50 hover:text-[#fffdf5] transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>Photo File</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="block w-full text-sm text-[#d6cbab]/70 file:mr-3 file:rounded-lg file:border-0 file:bg-[#0ea5e9] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#0a0a0a] file:cursor-pointer"
            />
            <p className="text-xs text-[#d6cbab]/40 mt-1.5">
              {uploading ? 'Processing photo...' : 'Upload a photo. It is resized automatically, then appears on the website when you save. Or paste an image URL/path below.'}
            </p>
          </div>
          {image && (
            <img src={image} alt="Gallery preview" className="w-full aspect-video object-cover rounded-xl border border-white/10" />
          )}
          <div>
            <label className={labelCls}>Image URL / Path</label>
            <input
              className={inputCls}
              value={image.startsWith('data:image/') ? '' : image}
              onChange={e => setImage(e.target.value)}
              placeholder={image.startsWith('data:image/') ? 'Uploaded photo attached. Choose a new file above or paste a URL here to replace it' : 'https://example.com/photo.jpg or /photo.jpg'}
            />
          </div>
          <div>
            <label className={labelCls}>Title *</label>
            <input className={inputCls} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Digital skills training session" required />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select className={inputCls} value={category} onChange={e => setCategory(e.target.value)}>
              {galleryCategories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea className={inputCls + ' resize-none'} rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Short caption for this photo" />
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="galleryIsActive" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="w-4 h-4 rounded" />
            <label htmlFor="galleryIsActive" className="text-sm text-[#d6cbab]">Visible on website</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-[#d6cbab] hover:bg-white/5 text-sm transition-all">Cancel</button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-bold py-2.5 px-4 rounded-xl text-sm transition-all disabled:opacity-50">
              <Save className="w-4 h-4" />{isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Testimonial Dialog ─────────────────────────────────────────
type TestimonialItem = { id: number; name: string; position?: string | null; company?: string | null; content: string; rating?: number | null; isActive?: boolean | null }
function TestimonialDialog({ item, onClose }: { item: TestimonialItem | null; onClose: () => void }) {
  const utils = trpc.useUtils()
  const [name, setName] = useState(item?.name ?? '')
  const [position, setPosition] = useState(item?.position ?? '')
  const [company, setCompany] = useState(item?.company ?? '')
  const [content, setContent] = useState(item?.content ?? '')
  const [rating, setRating] = useState(String(item?.rating ?? '5'))
  const [isActive, setIsActive] = useState(item?.isActive ?? true)

  const createMutation = trpc.admin.testimonials.create.useMutation({
    onSuccess: () => {
      toast.success('Testimonial created.')
      utils.admin.testimonials.list.invalidate()
      utils.public.testimonials.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })
  const updateMutation = trpc.admin.testimonials.update.useMutation({
    onSuccess: () => {
      toast.success('Testimonial updated.')
      utils.admin.testimonials.list.invalidate()
      utils.public.testimonials.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (item) {
      updateMutation.mutate({ id: item.id, name, position, company, content, rating: Number(rating), isActive })
    } else {
      createMutation.mutate({ name, position, company, content, rating: Number(rating) })
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className={modalOverlayCls} onClick={onClose}>
      <div className={modalCls} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-[#fffdf5]">{item ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
          <button onClick={onClose} className="text-[#d6cbab]/50 hover:text-[#fffdf5] transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>Name *</label>
            <input className={inputCls} value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" required />
          </div>
          <div>
            <label className={labelCls}>Position / Title</label>
            <input className={inputCls} value={position} onChange={e => setPosition(e.target.value)} placeholder="CEO, Program Manager..." />
          </div>
          <div>
            <label className={labelCls}>Company</label>
            <input className={inputCls} value={company} onChange={e => setCompany(e.target.value)} placeholder="Company name" />
          </div>
          <div>
            <label className={labelCls}>Testimonial *</label>
            <textarea className={inputCls + ' resize-none'} rows={4} value={content} onChange={e => setContent(e.target.value)} placeholder="What they said..." required />
          </div>
          <div>
            <label className={labelCls}>Rating (1–5)</label>
            <select className={inputCls} value={rating} onChange={e => setRating(e.target.value)}>
              {[1, 2, 3, 4, 5].map(r => <option key={r} value={r}>{r} star{r !== 1 ? 's' : ''}</option>)}
            </select>
          </div>
          {item && (
            <div className="flex items-center gap-3">
              <input type="checkbox" id="isActive" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="w-4 h-4 rounded" />
              <label htmlFor="isActive" className="text-sm text-[#d6cbab]">Active (visible on website)</label>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-[#d6cbab] hover:bg-white/5 text-sm transition-all">Cancel</button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-bold py-2.5 px-4 rounded-xl text-sm transition-all disabled:opacity-50">
              <Save className="w-4 h-4" />{isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Blog Dialog ────────────────────────────────────────────────
type BlogItem = { id: number; title: string; slug: string; excerpt?: string | null; content?: string | null; image?: string | null; category?: string | null; isPublished?: boolean | null }
function BlogDialog({ item, onClose }: { item: BlogItem | null; onClose: () => void }) {
  const utils = trpc.useUtils()
  const [title, setTitle] = useState(item?.title ?? '')
  const [slug, setSlug] = useState(item?.slug ?? '')
  const [excerpt, setExcerpt] = useState(item?.excerpt ?? '')
  const [content, setContent] = useState(item?.content ?? '')
  const [image, setImage] = useState(item?.image ?? '')
  const [category, setCategory] = useState(item?.category ?? '')
  const [isPublished, setIsPublished] = useState(item?.isPublished ?? false)

  const createMutation = trpc.admin.blog.create.useMutation({
    onSuccess: () => {
      toast.success('Blog post created.')
      utils.admin.blog.list.invalidate()
      utils.public.blog.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })
  const updateMutation = trpc.admin.blog.update.useMutation({
    onSuccess: () => {
      toast.success('Blog post updated.')
      utils.admin.blog.list.invalidate()
      utils.public.blog.list.invalidate()
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (item) {
      updateMutation.mutate({ id: item.id, title, slug, excerpt, content, image, category, isPublished })
    } else {
      createMutation.mutate({ title, slug, excerpt, content, image, category })
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className={modalOverlayCls} onClick={onClose}>
      <div className={modalCls} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-[#fffdf5]">{item ? 'Edit Blog Post' : 'New Blog Post'}</h2>
          <button onClick={onClose} className="text-[#d6cbab]/50 hover:text-[#fffdf5] transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>Title *</label>
            <input className={inputCls} value={title} onChange={e => setTitle(e.target.value)} placeholder="Post title" required />
          </div>
          <div>
            <label className={labelCls}>Slug *</label>
            <input className={inputCls} value={slug} onChange={e => setSlug(e.target.value)} placeholder="post-url-slug" required />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <input className={inputCls} value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Tech, Business, SME" />
          </div>
          <div>
            <label className={labelCls}>Excerpt / Summary</label>
            <textarea className={inputCls + ' resize-none'} rows={2} value={excerpt} onChange={e => setExcerpt(e.target.value)} placeholder="Short summary..." />
          </div>
          <div>
            <label className={labelCls}>Content</label>
            <textarea className={inputCls + ' resize-none'} rows={6} value={content} onChange={e => setContent(e.target.value)} placeholder="Write your full post here..." />
          </div>
          <div>
            <label className={labelCls}>Image URL</label>
            <input className={inputCls} value={image} onChange={e => setImage(e.target.value)} placeholder="https://..." />
          </div>
          {item && (
            <div className="flex items-center gap-3">
              <input type="checkbox" id="isPublished" checked={isPublished} onChange={e => setIsPublished(e.target.checked)} className="w-4 h-4 rounded" />
              <label htmlFor="isPublished" className="text-sm text-[#d6cbab]">Published (visible on website)</label>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-[#d6cbab] hover:bg-white/5 text-sm transition-all">Cancel</button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-bold py-2.5 px-4 rounded-xl text-sm transition-all disabled:opacity-50">
              <Save className="w-4 h-4" />{isPending ? 'Saving...' : 'Save Draft'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main Dashboard Component ───────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate()
  const { user, isAuthenticated, isLoading, logout } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: '/login',
  })
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Dialog state
  const [serviceDialog, setServiceDialog] = useState<{ open: boolean; item: ServiceItem | null }>({ open: false, item: null })
  const [portfolioDialog, setPortfolioDialog] = useState<{ open: boolean; item: PortfolioItem | null }>({ open: false, item: null })
  const [galleryDialog, setGalleryDialog] = useState<{ open: boolean; item: GalleryItem | null }>({ open: false, item: null })
  const [testimonialDialog, setTestimonialDialog] = useState<{ open: boolean; item: TestimonialItem | null }>({ open: false, item: null })
  const [blogDialog, setBlogDialog] = useState<{ open: boolean; item: BlogItem | null }>({ open: false, item: null })

  // Settings local state
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({})
  const [settingsSaving, setSettingsSaving] = useState(false)

  // Queries
  const { data: stats } = trpc.admin.dashboard.stats.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin',
  })
  const { data: chartData } = trpc.admin.dashboard.chartData.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin',
  })
  const { data: usersList } = trpc.admin.users.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin' && activeTab === 'users',
  })
  const { data: contactsList } = trpc.admin.contacts.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin' && (activeTab === 'contacts' || activeTab === 'dashboard'),
  })
  const { data: ticketsList } = trpc.admin.tickets.listAll.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin' && (activeTab === 'tickets' || activeTab === 'dashboard'),
  })
  const { data: servicesList } = trpc.admin.services.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin' && activeTab === 'services',
  })
  const { data: portfolioList } = trpc.admin.portfolio.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin' && activeTab === 'portfolio',
  })
  const { data: galleryList } = trpc.admin.gallery.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin' && activeTab === 'gallery',
  })
  const { data: testimonialsList } = trpc.admin.testimonials.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin' && activeTab === 'testimonials',
  })
  const { data: blogList } = trpc.admin.blog.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin' && activeTab === 'blog',
  })
  const { data: settingsList } = trpc.admin.settings.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin' && activeTab === 'settings',
  })

  const utils = trpc.useUtils()

  // Mutations
  const deleteUser = trpc.admin.users.delete.useMutation({
    onSuccess: () => { toast.success('User deleted'); utils.admin.users.list.invalidate() },
  })
  const updateUserRole = trpc.admin.users.updateRole.useMutation({
    onSuccess: () => { toast.success('Role updated'); utils.admin.users.list.invalidate() },
  })
  const markContactRead = trpc.admin.contacts.markRead.useMutation({
    onSuccess: () => { utils.admin.contacts.list.invalidate() },
  })
  const deleteContact = trpc.admin.contacts.delete.useMutation({
    onSuccess: () => { toast.success('Deleted'); utils.admin.contacts.list.invalidate() },
  })
  const updateTicketStatus = trpc.admin.tickets.updateStatus.useMutation({
    onSuccess: () => { toast.success('Status updated'); utils.admin.tickets.listAll.invalidate() },
  })
  const deleteService = trpc.admin.services.delete.useMutation({
    onSuccess: () => {
      toast.success('Deleted')
      utils.admin.services.list.invalidate()
      utils.public.services.list.invalidate()
    },
  })
  const deleteGalleryPhoto = trpc.admin.gallery.delete.useMutation({
    onSuccess: () => {
      toast.success('Photo removed from the gallery')
      utils.admin.gallery.list.invalidate()
      utils.public.gallery.list.invalidate()
    },
    onError: (e) => toast.error(e.message),
  })
  const deletePortfolio = trpc.admin.portfolio.delete.useMutation({
    onSuccess: () => {
      toast.success('Deleted')
      utils.admin.portfolio.list.invalidate()
      utils.public.portfolio.list.invalidate()
    },
  })
  const deleteTestimonial = trpc.admin.testimonials.delete.useMutation({
    onSuccess: () => {
      toast.success('Deleted')
      utils.admin.testimonials.list.invalidate()
      utils.public.testimonials.list.invalidate()
    },
  })
  const deleteBlog = trpc.admin.blog.delete.useMutation({
    onSuccess: () => {
      toast.success('Deleted')
      utils.admin.blog.list.invalidate()
      utils.public.blog.list.invalidate()
    },
  })
  const publishBlog = trpc.admin.blog.publish.useMutation({
    onSuccess: () => {
      toast.success('Published')
      utils.admin.blog.list.invalidate()
      utils.public.blog.list.invalidate()
    },
  })
  const updateSetting = trpc.admin.settings.update.useMutation()

  // Load settings into form when fetched
  useEffect(() => {
    if (settingsList) {
      const map: Record<string, string> = {}
      settingsList.forEach(s => { if (s.key) map[s.key] = s.value ?? '' })
      setSettingsForm(map)
    }
  }, [settingsList])

  useEffect(() => {
    if (isAuthenticated && user && user.role !== 'admin') {
      navigate('/portal')
    }
  }, [isAuthenticated, user, navigate])

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSettingsSaving(true)
    try {
      await Promise.all(
        Object.entries(settingsForm).map(([key, value]) =>
          updateSetting.mutateAsync({ key, value })
        )
      )
      // Invalidate public settings queries so frontend updates immediately
      utils.public.settings.get.invalidate()
      toast.success('Settings saved successfully.')
    } catch {
      toast.error('Failed to save some settings.')
    } finally {
      setSettingsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0ea5e9] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated || user?.role !== 'admin') return null

  const statCards = [
    { label: 'Total Users', value: stats?.users || 0, icon: Users, change: '+12%', color: 'from-blue-500 to-blue-600' },
    { label: 'Projects', value: stats?.projects || 0, icon: Briefcase, change: '+8%', color: 'from-green-500 to-green-600' },
    { label: 'Messages', value: stats?.messages || 0, icon: MessageSquare, change: '+24%', color: 'from-yellow-500 to-orange-500' },
    { label: 'Tickets', value: stats?.tickets || 0, icon: Ticket, change: '+5%', color: 'from-purple-500 to-purple-600' },
    { label: 'Blog Posts', value: stats?.blogPosts || 0, icon: BookOpen, change: '+15%', color: 'from-pink-500 to-pink-600' },
    { label: 'Revenue', value: `$${(stats?.revenue || 0).toFixed(0)}`, icon: BarChart3, change: '+18%', color: 'from-[#0ea5e9] to-[#2563eb]' },
  ]

  const barChartData = {
    labels: chartData?.monthlyProjects?.map((d) => d.month) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Projects',
      data: chartData?.monthlyProjects?.map((d) => d.count) || [3, 5, 4, 7, 6, 8],
      backgroundColor: 'rgba(248, 161, 58, 0.6)',
      borderColor: '#0ea5e9',
      borderWidth: 1,
      borderRadius: 6,
    }],
  }

  const lineChartData = {
    labels: chartData?.monthlyRevenue?.map((d) => d.month) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Revenue ($)',
      data: chartData?.monthlyRevenue?.map((d) => Number(d.total)) || [1200, 2500, 1800, 3200, 2800, 4100],
      borderColor: '#0ea5e9',
      backgroundColor: 'rgba(248, 161, 58, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#0ea5e9',
    }],
  }

  const doughnutData = {
    labels: ['Web', 'Mobile', 'AI', 'Networking', 'Security'],
    datasets: [{
      data: [35, 25, 20, 12, 8],
      backgroundColor: ['#0ea5e9', '#2563eb', '#3b82f6', '#8b5cf6', '#10b981'],
      borderWidth: 0,
    }],
  }

  const chartOptions = {
    responsive: true,
    plugins: { legend: { labels: { color: '#d6cbab' } } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#d6cbab' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#d6cbab' } },
    },
  }

  const doughnutOptions = {
    responsive: true,
    plugins: { legend: { position: 'bottom' as const, labels: { color: '#d6cbab', padding: 20 } } },
  }

  // ── Settings keys definition ──
  const settingFields = [
    { key: 'company_name', label: 'Company Name', placeholder: 'Inskill Business Consultants' },
    { key: 'company_email', label: 'Company Email', placeholder: 'info@inskillconsultants.com' },
    { key: 'company_phone', label: 'Company Phone', placeholder: '+256 700 123 456' },
    { key: 'company_address', label: 'Company Address', placeholder: 'Plot 42, Kampala Road, Kampala, Uganda' },
    { key: 'hero_title', label: 'Hero Title', placeholder: 'Empowering Refugees Through Training' },
    { key: 'hero_subtitle', label: 'Hero Subtitle', placeholder: 'Brief tagline shown below the hero title...' },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {statCards.map((stat) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="dark-card p-5 hover:border-white/20 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                      <stat.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="flex items-center gap-1 text-green-400 text-xs font-medium">
                      <TrendingUp className="w-3 h-3" />
                      {stat.change}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-[#fffdf5]">{stat.value}</p>
                  <p className="text-[#d6cbab]/60 text-sm">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="dark-card p-4 sm:p-6">
                <h3 className="text-[#fffdf5] font-semibold mb-4">Monthly Projects</h3>
                <Bar data={barChartData} options={chartOptions} />
              </div>
              <div className="dark-card p-4 sm:p-6">
                <h3 className="text-[#fffdf5] font-semibold mb-4">Revenue Trends</h3>
                <Line data={lineChartData} options={chartOptions} />
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="dark-card p-4 sm:p-6">
                <h3 className="text-[#fffdf5] font-semibold mb-4">Project Categories</h3>
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>
              <div className="lg:col-span-2 dark-card p-6">
                <h3 className="text-[#fffdf5] font-semibold mb-4">Recent Messages</h3>
                {contactsList && contactsList.length > 0 ? (
                  <div className="space-y-3">
                    {contactsList.slice(0, 5).map((msg) => (
                      <div key={msg.id} className="flex items-start justify-between gap-3 py-2 border-b border-white/5 last:border-0">
                        <div className="min-w-0 flex-1">
                          <p className="text-[#fffdf5] text-sm font-medium truncate">{msg.name}</p>
                          <p className="text-[#d6cbab]/50 text-xs">{msg.message?.slice(0, 60)}...</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {!msg.isRead && (
                            <button onClick={() => markContactRead.mutate({ id: msg.id })} className="text-xs text-[#0ea5e9] hover:text-[#2563eb] transition-colors">
                              Mark Read
                            </button>
                          )}
                          <button onClick={() => deleteContact.mutate({ id: msg.id })} className="text-red-400/50 hover:text-red-400 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#d6cbab]/40 text-sm text-center py-8">No messages yet</p>
                )}
              </div>
            </div>
          </div>
        )

      case 'users':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[#fffdf5] font-semibold">Users & Clients</h3>
            </div>
            <div className="dark-card overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Name</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Email</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Role</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Joined</th>
                    <th className="text-right text-[#d6cbab]/60 text-sm font-medium p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList?.map((u) => (
                    <tr key={u.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center text-[#0a0a0a] text-xs font-bold">
                            {u.name?.charAt(0) || 'U'}
                          </div>
                          <span className="text-[#fffdf5] text-sm">{u.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="p-4 text-[#d6cbab] text-sm">{u.email || '-'}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[u.role]}`}>{u.role}</span>
                      </td>
                      <td className="p-4 text-[#d6cbab]/50 text-sm">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => updateUserRole.mutate({ id: u.id, role: u.role === 'admin' ? 'user' : 'admin' })}
                            className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#d6cbab] hover:bg-[#0ea5e9]/20 hover:text-[#0ea5e9] transition-all"
                            title={u.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                          >
                            <Shield className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteUser.mutate({ id: u.id })}
                            className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-red-400/50 hover:bg-red-500/10 hover:text-red-400 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )

      case 'contacts':
        return (
          <div className="space-y-6">
            <h3 className="text-[#fffdf5] font-semibold">Contact Messages</h3>
            <div className="dark-card overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Name</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Email</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Subject</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Message</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Status</th>
                    <th className="text-right text-[#d6cbab]/60 text-sm font-medium p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contactsList?.map((msg) => (
                    <tr key={msg.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                      <td className="p-4 text-[#fffdf5] text-sm">{msg.name}</td>
                      <td className="p-4 text-[#d6cbab] text-sm">{msg.email}</td>
                      <td className="p-4 text-[#d6cbab] text-sm">{msg.subject || '-'}</td>
                      <td className="p-4 text-[#d6cbab]/60 text-sm max-w-xs truncate">{msg.message}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[String(msg.isRead)]}`}>
                          {msg.isRead ? 'Read' : 'New'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!msg.isRead && (
                            <button onClick={() => markContactRead.mutate({ id: msg.id })} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-green-400 hover:bg-green-500/10 transition-all">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => deleteContact.mutate({ id: msg.id })} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-red-400/50 hover:bg-red-500/10 hover:text-red-400 transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )

      case 'tickets':
        return (
          <div className="space-y-6">
            <h3 className="text-[#fffdf5] font-semibold">Support Tickets</h3>
            <div className="dark-card overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Title</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Description</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Priority</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Status</th>
                    <th className="text-right text-[#d6cbab]/60 text-sm font-medium p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ticketsList?.map((ticket) => (
                    <tr key={ticket.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                      <td className="p-4 text-[#fffdf5] text-sm font-medium">{ticket.title}</td>
                      <td className="p-4 text-[#d6cbab]/60 text-sm max-w-xs truncate">{ticket.description}</td>
                      <td className="p-4">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-[#d6cbab]">{ticket.priority}</span>
                      </td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[ticket.status || 'open']}`}>{ticket.status}</span>
                      </td>
                      <td className="p-4 text-right">
                        <select
                          value={ticket.status || 'open'}
                          onChange={(e) => updateTicketStatus.mutate({ id: ticket.id, status: e.target.value as 'open' | 'in_progress' | 'resolved' | 'closed' })}
                          className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[#d6cbab] text-xs focus:outline-none focus:border-[#0ea5e9]/50"
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )

      case 'services':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[#fffdf5] font-semibold">Services</h3>
              <button
                onClick={() => setServiceDialog({ open: true, item: null })}
                className="flex items-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-semibold py-2 px-4 rounded-xl text-sm transition-all"
              >
                <Plus className="w-4 h-4" /> Add Service
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {servicesList?.map((service) => (
                <div key={service.id} className="dark-card p-5 hover:border-[#0ea5e9]/30 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-[#fffdf5] font-semibold">{service.title}</h4>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setServiceDialog({ open: true, item: service as ServiceItem })}
                        className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#d6cbab] hover:bg-[#0ea5e9]/20 hover:text-[#0ea5e9] transition-all"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteService.mutate({ id: service.id })}
                        className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-red-400/50 hover:bg-red-500/10 hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[#d6cbab]/60 text-sm mb-3">{service.description?.slice(0, 100)}...</p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[String(service.isActive)]}`}>
                      {service.isActive ? 'Active' : 'Inactive'}
                    </span>
                    {service.icon && (
                      <span className="text-xs text-[#d6cbab]/40 font-mono">icon: {service.icon}</span>
                    )}
                  </div>
                </div>
              ))}
              {(!servicesList || servicesList.length === 0) && (
                <div className="col-span-3 text-center py-12 text-[#d6cbab]/40">
                  No services yet. Click "Add Service" to create one.
                </div>
              )}
            </div>
          </div>
        )

      case 'portfolio':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[#fffdf5] font-semibold">Portfolio</h3>
              <button
                onClick={() => setPortfolioDialog({ open: true, item: null })}
                className="flex items-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-semibold py-2 px-4 rounded-xl text-sm transition-all"
              >
                <Plus className="w-4 h-4" /> Add Project
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {portfolioList?.map((item) => (
                <div key={item.id} className="dark-card overflow-hidden hover:border-[#0ea5e9]/30 transition-all">
                  <div className="aspect-video bg-[#141414]">
                    {item.image ? (
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#d6cbab]/20">
                        <Briefcase className="w-10 h-10" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[#fffdf5] font-semibold">{item.title}</h4>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setPortfolioDialog({ open: true, item: item as PortfolioItem })}
                          className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#d6cbab] hover:bg-[#0ea5e9]/20 hover:text-[#0ea5e9] transition-all"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deletePortfolio.mutate({ id: item.id })}
                          className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-red-400/50 hover:bg-red-500/10 hover:text-red-400 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#0ea5e9]/10 text-[#0ea5e9]">{item.category}</span>
                      {item.isFeatured && <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400">Featured</span>}
                    </div>
                  </div>
                </div>
              ))}
              {(!portfolioList || portfolioList.length === 0) && (
                <div className="col-span-3 text-center py-12 text-[#d6cbab]/40">
                  No portfolio items yet. Click "Add Project" to create one.
                </div>
              )}
            </div>
          </div>
        )

      case 'gallery':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[#fffdf5] font-semibold">Photo Gallery</h3>
              <button
                onClick={() => setGalleryDialog({ open: true, item: null })}
                className="flex items-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-semibold py-2 px-4 rounded-xl text-sm transition-all"
              >
                <Plus className="w-4 h-4" /> Add Photo
              </button>
            </div>
            <p className="text-[#d6cbab]/50 text-sm">
              Uploaded photos appear in the website Photo Gallery as soon as you save. Use the pencil to update a photo or caption, or the trash icon to remove it.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {galleryList?.map((photo) => (
                <div key={photo.id} className="dark-card overflow-hidden hover:border-[#0ea5e9]/30 transition-all">
                  <div className="aspect-video bg-[#141414]">
                    {photo.image ? (
                      <img src={photo.image} alt={photo.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#d6cbab]/20">
                        <ImageIcon className="w-10 h-10" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[#fffdf5] font-semibold">{photo.title}</h4>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setGalleryDialog({ open: true, item: photo as GalleryItem })}
                          className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#d6cbab] hover:bg-[#0ea5e9]/20 hover:text-[#0ea5e9] transition-all"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteGalleryPhoto.mutate({ id: photo.id })}
                          className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-red-400/50 hover:bg-red-500/10 hover:text-red-400 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {photo.category && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-[#0ea5e9]/10 text-[#0ea5e9]">{photo.category}</span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[String(photo.isActive)]}`}>
                        {photo.isActive ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {(!galleryList || galleryList.length === 0) && (
                <div className="col-span-full text-center py-12 text-[#d6cbab]/40">
                  No gallery photos yet. Click "Add Photo" to upload one.
                </div>
              )}
            </div>
          </div>
        )

      case 'testimonials':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[#fffdf5] font-semibold">Testimonials</h3>
              <button
                onClick={() => setTestimonialDialog({ open: true, item: null })}
                className="flex items-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-semibold py-2 px-4 rounded-xl text-sm transition-all"
              >
                <Plus className="w-4 h-4" /> Add Testimonial
              </button>
            </div>
            <div className="space-y-4">
              {testimonialsList?.map((t) => (
                <div key={t.id} className="dark-card p-5 flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center text-[#0a0a0a] text-sm font-bold shrink-0">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-[#fffdf5] font-semibold text-sm">{t.name}</p>
                        <p className="text-[#d6cbab]/50 text-xs">{t.position}, {t.company}</p>
                      </div>
                    </div>
                    <p className="text-[#d6cbab]/70 text-sm">{t.content}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-yellow-400 text-xs">{'★'.repeat(t.rating || 5)}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[String(t.isActive)]}`}>
                        {t.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4 shrink-0">
                    <button
                      onClick={() => setTestimonialDialog({ open: true, item: t as TestimonialItem })}
                      className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#d6cbab] hover:bg-[#0ea5e9]/20 hover:text-[#0ea5e9] transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteTestimonial.mutate({ id: t.id })}
                      className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-red-400/50 hover:bg-red-500/10 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {(!testimonialsList || testimonialsList.length === 0) && (
                <div className="text-center py-12 text-[#d6cbab]/40">
                  No testimonials yet. Click "Add Testimonial" to create one.
                </div>
              )}
            </div>
          </div>
        )

      case 'blog':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[#fffdf5] font-semibold">Blog Posts</h3>
              <button
                onClick={() => setBlogDialog({ open: true, item: null })}
                className="flex items-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-semibold py-2 px-4 rounded-xl text-sm transition-all"
              >
                <Plus className="w-4 h-4" /> New Post
              </button>
            </div>
            <div className="dark-card overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Title</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Category</th>
                    <th className="text-left text-[#d6cbab]/60 text-sm font-medium p-4">Status</th>
                    <th className="text-right text-[#d6cbab]/60 text-sm font-medium p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogList?.posts.map((post) => (
                    <tr key={post.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                      <td className="p-4 text-[#fffdf5] text-sm font-medium">{post.title}</td>
                      <td className="p-4 text-[#d6cbab] text-sm">{post.category || '-'}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[String(post.isPublished)]}`}>
                          {post.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setBlogDialog({ open: true, item: post as BlogItem })}
                            className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#d6cbab] hover:bg-[#0ea5e9]/20 hover:text-[#0ea5e9] transition-all"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {!post.isPublished && (
                            <button onClick={() => publishBlog.mutate({ id: post.id })} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-green-400 hover:bg-green-500/10 transition-all">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => deleteBlog.mutate({ id: post.id })} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-red-400/50 hover:bg-red-500/10 hover:text-red-400 transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )

      case 'settings':
        return (
          <div className="max-w-2xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[#fffdf5] font-semibold">Website Settings</h3>
                <p className="text-[#d6cbab]/50 text-xs mt-1">Changes are reflected live on the public website.</p>
              </div>
            </div>
            <form onSubmit={handleSaveSettings} className="dark-card p-6 space-y-5">
              <div className="pb-3 border-b border-white/5">
                <p className="text-[#0ea5e9] text-xs font-semibold uppercase tracking-wider">Company Information</p>
              </div>
              {settingFields.slice(0, 4).map(field => (
                <div key={field.key}>
                  <label className={labelCls}>{field.label}</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={settingsForm[field.key] ?? ''}
                    onChange={e => setSettingsForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                  />
                </div>
              ))}
              <div className="pb-3 pt-2 border-b border-white/5">
                <p className="text-[#0ea5e9] text-xs font-semibold uppercase tracking-wider">Hero Section</p>
              </div>
              {settingFields.slice(4).map(field => (
                <div key={field.key}>
                  <label className={labelCls}>{field.label}</label>
                  {field.key === 'hero_subtitle' ? (
                    <textarea
                      className={inputCls + ' resize-none'}
                      rows={3}
                      value={settingsForm[field.key] ?? ''}
                      onChange={e => setSettingsForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                      placeholder={field.placeholder}
                    />
                  ) : (
                    <input
                      type="text"
                      className={inputCls}
                      value={settingsForm[field.key] ?? ''}
                      onChange={e => setSettingsForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                      placeholder={field.placeholder}
                    />
                  )}
                </div>
              ))}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="flex items-center gap-2 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-[#0a0a0a] font-bold py-3 px-6 rounded-xl text-sm transition-all disabled:opacity-50 shadow-lg shadow-[#0ea5e9]/20"
                >
                  <Save className="w-4 h-4" />
                  {settingsSaving ? 'Saving...' : 'Save All Settings'}
                </button>
              </div>
            </form>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex min-w-0">
      {/* Dialogs */}
      {serviceDialog.open && (
        <ServiceDialog item={serviceDialog.item} onClose={() => setServiceDialog({ open: false, item: null })} />
      )}
      {portfolioDialog.open && (
        <PortfolioDialog item={portfolioDialog.item} onClose={() => setPortfolioDialog({ open: false, item: null })} />
      )}
      {galleryDialog.open && (
        <GalleryDialog item={galleryDialog.item} onClose={() => setGalleryDialog({ open: false, item: null })} />
      )}
      {testimonialDialog.open && (
        <TestimonialDialog item={testimonialDialog.item} onClose={() => setTestimonialDialog({ open: false, item: null })} />
      )}
      {blogDialog.open && (
        <BlogDialog item={blogDialog.item} onClose={() => setBlogDialog({ open: false, item: null })} />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/5 bg-[#0a0a0a] fixed h-full">
        <div className="p-6 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center">
            <span className="text-[#0a0a0a] font-bold text-sm">I</span>
          </div>
          <span className="text-[#fffdf5] font-semibold">Admin</span>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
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
          <span className="text-[#fffdf5] font-semibold text-sm">Admin</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-[#fffdf5]">
          {mobileMenuOpen ? <XIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-[#0a0a0a]/95 backdrop-blur-xl pt-16 overflow-y-auto">
          <nav className="p-4 space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false) }}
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
        <div className="w-full p-4 lg:p-8 max-w-7xl">
          <div className="flex items-start justify-between gap-3 mb-8">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-[#fffdf5] break-words">
                {sidebarItems.find(i => i.id === activeTab)?.label || 'Dashboard'}
              </h1>
              <p className="text-[#d6cbab]/60 text-sm mt-1">Welcome back, {user?.name?.split(' ')[0] || 'Admin'}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center text-[#0a0a0a] text-sm font-bold">
                {user?.name?.charAt(0) || 'A'}
              </div>
            </div>
          </div>
          {renderContent()}
        </div>
      </main>
    </div>
  )
}

function XIcon(props: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function MenuIcon(props: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  )
}

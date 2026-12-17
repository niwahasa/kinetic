import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { trpc } from '@/providers/trpc'

type Photo = {
  id: number
  title: string
  description: string | null
  category: string | null
  image: string
}

const BATCH_SIZE = 12

// Shown only while gallery data is loading/unavailable. Once the API has
// loaded, its photos (including an empty list) are authoritative, so photos
// removed in the admin dashboard really disappear from the website.
const fallbackPhotos: Photo[] = [
  {
    id: 1,
    title: 'Facilitating a workshop session',
    description: 'Interactive workshop discussion with participants.',
    category: 'Training',
    image: '/hero-bg.jpg',
  },
  {
    id: 2,
    title: 'IBC at the NSSF Hi-Innovator Pitch Day',
    description: 'IBC representatives with partners on stage at the pitch day event.',
    category: 'Events',
    image: '/staff-1.jpg',
  },
  {
    id: 3,
    title: 'Presenting at a training session',
    description: 'Presenting to participants during a training session.',
    category: 'Training',
    image: '/staff-3.jpg',
  },
]

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -60 : 60, opacity: 0 }),
}

export default function Gallery() {
  const utils = trpc.useUtils()
  const initial = trpc.public.gallery.list.useQuery({ limit: BATCH_SIZE, offset: 0 })

  const [photos, setPhotos] = useState<Photo[]>([])
  const [nextOffset, setNextOffset] = useState<number | null>(null)
  const [loadedFromApi, setLoadedFromApi] = useState(false)
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [loadingMore, setLoadingMore] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    if (initial.data && !loadedFromApi) {
      setPhotos(initial.data.photos)
      setNextOffset(initial.data.nextOffset)
      setLoadedFromApi(true)
    }
  }, [initial.data, loadedFromApi])

  const displayPhotos = loadedFromApi ? photos : initial.isError ? [] : fallbackPhotos
  const current = displayPhotos[index]
  const hasMore = nextOffset !== null

  const loadMore = async () => {
    if (nextOffset === null || loadingMore) return false
    setLoadingMore(true)
    try {
      const result = await utils.public.gallery.list.fetch({
        limit: BATCH_SIZE,
        offset: nextOffset,
      })
      setPhotos((previous) => [...previous, ...result.photos])
      setNextOffset(result.nextOffset)
      return result.photos.length > 0
    } finally {
      setLoadingMore(false)
    }
  }

  // Next keeps moving through the loaded photos, fetches another batch at the
  // end, and finally wraps back to the first photo for a continuous chain.
  const goNext = async () => {
    if (displayPhotos.length === 0) return
    setDirection(1)
    if (index < displayPhotos.length - 1) {
      setIndex(index + 1)
      return
    }
    if (hasMore) {
      const added = await loadMore()
      if (added) setIndex(displayPhotos.length)
      else setIndex(0)
      return
    }
    setIndex(0)
  }

  const goPrevious = () => {
    if (displayPhotos.length === 0) return
    setDirection(-1)
    setIndex((i) => (i === 0 ? displayPhotos.length - 1 : i - 1))
  }

  useEffect(() => {
    if (!lightboxOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowLeft') goPrevious()
      if (e.key === 'ArrowRight') void goNext()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxOpen, index, displayPhotos.length, hasMore])

  return (
    <section id="gallery" className="relative py-16 sm:py-24 lg:py-32 bg-white">
      <div className="section-padding">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-10 sm:mb-16"
          >
            <span className="text-[#0ea5e9] text-sm font-medium uppercase tracking-wider mb-4 block">
              Our Activities
            </span>
            <h2 className="heading-lg text-[#0f172a] mb-4">
              Photo <span className="gradient-text">Gallery</span>
            </h2>
            <p className="text-[#334155] max-w-2xl mx-auto">
              Moments from our trainings, events, and activities empowering refugees and
              host-community entrepreneurs. Use the arrows or swipe to keep exploring.
            </p>
          </motion.div>

          {displayPhotos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-[#f0f9ff] px-6 py-16 text-center">
              <Images className="w-10 h-10 mx-auto mb-4 text-[#0ea5e9]" />
              <p className="text-[#475569]">
                Photos from our training sessions, events, and activities will appear here soon.
              </p>
            </div>
          ) : (
            <>
              <div className="relative rounded-2xl overflow-hidden shadow-sm border border-slate-100 bg-[#f0f9ff]">
                <div className="relative aspect-[4/3] sm:aspect-[16/9] overflow-hidden">
                  <AnimatePresence mode="wait" custom={direction} initial={false}>
                    {current && (
                      <motion.div
                        key={current.id}
                        custom={direction}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.15}
                        onDragEnd={(_, info) => {
                          if (info.offset.x < -60 || info.velocity.x < -400) void goNext()
                          else if (info.offset.x > 60 || info.velocity.x > 400) goPrevious()
                        }}
                        onClick={() => setLightboxOpen(true)}
                        className="absolute inset-0 cursor-pointer"
                      >
                        <img
                          src={current.image}
                          alt={current.title}
                          className="w-full h-full object-cover pointer-events-none"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/85 via-[#0f172a]/10 to-transparent" />
                        {current.category && (
                          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#0ea5e9]/20 backdrop-blur-sm text-[#e0f2fe] text-xs font-medium uppercase">
                            {current.category}
                          </span>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
                          <h3 className="text-white font-semibold text-xl sm:text-2xl leading-snug">
                            {current.title}
                          </h3>
                          {current.description && (
                            <p className="text-slate-200 text-sm mt-2 max-w-2xl line-clamp-2">
                              {current.description}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={goPrevious}
                    aria-label="Previous photo"
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-[#0ea5e9] transition-colors z-10"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void goNext()}
                    aria-label="Next photo"
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-[#0ea5e9] transition-colors z-10 disabled:opacity-60"
                    disabled={loadingMore}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {(loadingMore || hasMore) && (
                  <div className="flex items-center justify-center gap-3 px-4 py-3 border-t border-slate-100 text-sm text-[#64748b]">
                    {loadingMore && <span className="text-[#0ea5e9]">Loading more…</span>}
                    {!loadingMore && hasMore && (
                      <button
                        type="button"
                        onClick={() => void loadMore()}
                        className="text-[#0ea5e9] hover:text-[#2563eb] font-medium"
                      >
                        Load more
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {lightboxOpen && current && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo viewer"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-[#0ea5e9] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            {displayPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); goPrevious() }}
                  aria-label="Previous photo"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-[#0ea5e9] transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); void goNext() }}
                  aria-label="Next photo"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-[#0ea5e9] transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
            <figure className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <img src={current.image} alt={current.title} className="w-full max-h-[78vh] object-contain rounded-xl" />
              <figcaption className="text-center mt-4">
                <p className="text-white font-semibold">{current.title}</p>
                {current.description && <p className="text-slate-300 text-sm mt-1">{current.description}</p>}
              </figcaption>
            </figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

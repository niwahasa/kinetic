import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react'
import { trpc } from '@/providers/trpc'

const fallbackTestimonials = [
  {
    id: 1,
    name: 'Robert Katureebe',
    position: 'Program Manager',
    company: 'NSSF Hi-Innovator',
    content: 'Partnering with Inskill Business Consultants on the Digital Compliance Platform has streamlined our SME selection. We can now track readiness in real time.',
    rating: 5,
    avatar: '',
  },
  {
    id: 2,
    name: 'Patricia Tumusiime',
    position: 'Director',
    company: 'UNBS Compliance Unit',
    content: 'The Quality Readiness Academy has significantly reduced the cost of training for Q-Mark acquisition. SMEs are entering testing laboratories better prepared than ever.',
    rating: 5,
    avatar: '',
  },
  {
    id: 3,
    name: 'Michael Kasule',
    position: 'Founder',
    company: 'Kasule Light Manufacturing Ltd',
    content: 'Through IBC, we accessed shared production facilities, trained our team in digital skills, and secured our UNBS Q-Mark certification. Our production has doubled.',
    rating: 5,
    avatar: '',
  },
]

export default function Testimonials() {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(0)
  const { data: apiTestimonials } = trpc.public.testimonials.list.useQuery()

  const testimonials = apiTestimonials && apiTestimonials.length > 0
    ? apiTestimonials.filter((t) => t.isActive).map((t) => ({
        id: t.id,
        name: t.name,
        position: t.position || '',
        company: t.company || '',
        content: t.content,
        rating: t.rating || 5,
        avatar: t.avatar || '',
      }))
    : fallbackTestimonials

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1)
      setCurrent((prev) => (prev + 1) % testimonials.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [testimonials.length])

  const goTo = (index: number) => {
    setDirection(index > current ? 1 : -1)
    setCurrent(index)
  }

  const prev = () => {
    setDirection(-1)
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const next = () => {
    setDirection(1)
    setCurrent((prev) => (prev + 1) % testimonials.length)
  }

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d < 0 ? 300 : -300, opacity: 0 }),
  }

  return (
    <section className="relative py-16 sm:py-24 lg:py-32 bg-white">
      <div className="section-padding">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-10 sm:mb-16"
          >
            <span className="text-[#0ea5e9] text-sm font-medium uppercase tracking-wider mb-4 block">
              Testimonials
            </span>
            <h2 className="heading-lg text-[#0f172a] mb-4">
              Client <span className="gradient-text">Reviews</span>
            </h2>
          </motion.div>

          <div className="relative">
            <div className="overflow-hidden min-h-[280px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={current}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                  className="glass-card p-5 sm:p-8 lg:p-12 text-center"
                >
                  <Quote className="w-10 h-10 text-[#0ea5e9]/30 mx-auto mb-6" />
                  <p className="text-[#0f172a] text-lg lg:text-xl leading-relaxed mb-8 max-w-3xl mx-auto">
                    "{testimonials[current].content}"
                  </p>
                  <div className="flex items-center justify-center gap-1 mb-4">
                    {Array.from({ length: testimonials[current].rating }).map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-[#0ea5e9] text-[#0ea5e9]" />
                    ))}
                  </div>
                  <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center text-[#0ea5e9] font-semibold">
                      {testimonials[current].avatar ? (
                        <img
                          src={testimonials[current].avatar}
                          alt={testimonials[current].name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        testimonials[current].name.charAt(0)
                      )}
                    </div>
                    <div className="text-center sm:text-left">
                      <p className="text-[#0f172a] font-semibold">{testimonials[current].name}</p>
                      <p className="text-[#475569] text-sm">
                        {testimonials[current].position}, {testimonials[current].company}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={prev}
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-[#475569] hover:bg-[#0ea5e9]/10 hover:text-[#0ea5e9] transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                      i === current ? 'bg-[#0ea5e9] w-8' : 'bg-slate-200 hover:bg-slate-300'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={next}
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-[#475569] hover:bg-[#0ea5e9]/10 hover:text-[#0ea5e9] transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

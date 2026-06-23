import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import { trpc } from '@/providers/trpc'

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { data: heroTitle } = trpc.public.settings.get.useQuery({ key: 'hero_title' })
  const { data: heroSubtitle } = trpc.public.settings.get.useQuery({ key: 'hero_subtitle' })

  const displayTitle = heroTitle || 'Bridging the SME Development Gap'
  const displaySubtitle = heroSubtitle || 'Kinetic Business Solutions (KBS) sitting at the intersection of traditional interventions, certification, and MSMEs looking to scale. We establish repeatable processes for long-term sustainability.'


  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles: Array<{
      x: number
      y: number
      size: number
      speedX: number
      speedY: number
      opacity: number
    }> = []

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: -Math.random() * 0.5 - 0.1,
        opacity: Math.random() * 0.5 + 0.1,
      })
    }

    let animationId: number
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach((p) => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(14, 165, 233, ${p.opacity})`
        ctx.fill()

        p.x += p.speedX
        p.y += p.speedY

        if (p.y < -10) {
          p.y = canvas.height + 10
          p.x = Math.random() * canvas.width
        }
        if (p.x < -10) p.x = canvas.width + 10
        if (p.x > canvas.width + 10) p.x = -10
      })
      animationId = requestAnimationFrame(animate)
    }
    animate()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/hero-bg.jpg)', backgroundPosition: 'center 30%' }}
      />
      {/* Dark overlay so text is readable over the photo */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a]/55 via-[#0f172a]/30 to-[#f0f9ff]/90" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0ea5e9]/10 to-transparent" />

      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      <div className="relative z-10 section-padding text-center max-w-5xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="heading-xl text-white mb-6"
        >
          {displayTitle === 'Bridging the SME Development Gap' ? (
            <>
              Bridging the SME
              <br />
              <span className="bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] bg-clip-text text-transparent">
                Development Gap
              </span>
            </>
          ) : (
            displayTitle
          )}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-slate-200 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          {displaySubtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a href="#pathway" className="btn-primary flex items-center gap-2">
            Explore Pathway
            <ArrowRight className="w-4 h-4" />
          </a>
          <a href="#contact" className="btn-outline flex items-center gap-2">
            <Play className="w-4 h-4" />
            Partner With Us
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="mt-20 flex items-center justify-center gap-12"
        >
          {[
            { value: '500+', label: 'MSMEs Tracked' },
            { value: '5+', label: 'Strategic Partners' },
            { value: '6-Step', label: 'Growth Pathway' },
            { value: '100%', label: 'Compliance Focus' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-[#0ea5e9]">{stat.value}</div>
              <div className="text-slate-300 text-xs mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#f0f9ff] to-transparent" />
    </section>
  )
}

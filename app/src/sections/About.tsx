import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Target, Eye, Heart, Award } from 'lucide-react'

const values = [
  {
    icon: Target,
    title: 'Our Mission',
    description: 'To train and empower refugees through customized digital transformation, quality certifications, and data intelligence, so they can build sustainable businesses and livelihoods.',
  },
  {
    icon: Eye,
    title: 'Our Vision',
    description: 'To establish a repeatable, sustainable framework that empowers refugees and host communities to build lasting livelihoods and employment.',
  },
  {
    icon: Heart,
    title: 'Core Values',
    description: 'Sustainability, compliance, digital innovation, and standards-driven growth guide everything we do at IBC.',
  },
  {
    icon: Award,
    title: 'Our Promise',
    description: 'We promise to equip refugee entrepreneurs and MSMEs with robust processes, lowering certification barriers and ensuring market readiness.',
  },
]

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    let start = 0
    const duration = 2000
    const increment = target / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target])

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  )
}

export default function About() {
  const stats = [
    { value: 500, suffix: '+', label: 'MSMEs Tracked' },
    { value: 5, suffix: '+', label: 'National Partners' },
    { value: 6, suffix: '-Step', label: 'Growth Pathway' },
    { value: 100, suffix: '%', label: 'Quality Focused' },
  ]

  return (
    <section id="about" className="relative py-16 sm:py-24 lg:py-32 bg-[#f0f9ff]">
      <div className="section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center mb-12 lg:mb-24">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <span className="text-[#0ea5e9] text-sm font-medium uppercase tracking-wider mb-4 block">
                About Us
              </span>
              <h2 className="heading-lg text-[#0f172a] mb-6">
                About <span className="gradient-text">IBC</span>
              </h2>
              <p className="text-[#334155] text-lg leading-relaxed mb-6">
                Inskill Business Consultancy (IBC) focuses on training and empowering refugees, particularly in
                refugee-hosting communities and urban settlements, to start and grow sustainable businesses. We
                bridge the gap between traditional bookkeeping/marketing training and the vital requirements of
                digital transformation, product quality standards, and regulatory compliance.
              </p>
              <p className="text-[#475569] leading-relaxed">
                Refugees and other MSMEs often struggle with product quality, high certification costs, informal
                processes, and compliance. We coordinate a pathway that integrates training, finance, certification,
                and market access, establishing repeatable processes for long-term sustainability.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {values.map((item, i) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="glass-card p-5 sm:p-6 hover:border-[#0ea5e9]/30 transition-all duration-300 group"
                  >
                    <item.icon className="w-8 h-8 text-[#0ea5e9] mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="text-[#0f172a] font-semibold text-lg mb-2">{item.title}</h3>
                    <p className="text-[#475569] text-sm leading-relaxed">{item.description}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="glass-card p-8 lg:p-12"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-4xl lg:text-5xl font-bold text-[#0ea5e9] mb-2">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-[#64748b] text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

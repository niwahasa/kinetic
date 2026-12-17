import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Code, Globe, Smartphone, Brain, Lightbulb,
  Network, Camera, Shield, Cloud, BarChart3,
  TrendingUp, Plug, ArrowRight, Settings, Laptop,
} from 'lucide-react'
import { trpc } from '@/providers/trpc'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  code: Code,
  globe: Globe,
  smartphone: Smartphone,
  brain: Brain,
  lightbulb: Lightbulb,
  network: Network,
  camera: Camera,
  shield: Shield,
  cloud: Cloud,
  'bar-chart': BarChart3,
  'trending-up': TrendingUp,
  plug: Plug,
  settings: Settings,
  laptop: Laptop,
}

const fallbackServices = [
  {
    title: "Quality Readiness",
    description: "Bespoke Business Transformation Training and online certification licensing through the Quality Readiness Academy for refugee and host-community SMEs, in partnership with TVETs, Incubators, and international bodies.",
    icon: "brain",
    features: [
      "Online certification curriculum covering product development and certification",
      "Curriculum customizations to suit the local market with international partners",
      "Licensing training institutions and partners to reduce delivery costs"
    ]
  },
  {
    title: "Digital Solutions",
    description: "Artificial Intelligence (AI)-powered web and mobile solutions, including the Digital Compliance Platform, to train refugees digitally, track MSME readiness, manage certification journeys, monitor regulatory compliance, and calculate compliance scores.",
    icon: "laptop",
    features: [
      "Track MSME readiness and manage certification journeys step-by-step",
      "Use Artificial Intelligence (AI) for compliance monitoring and instant compliance scores",
      "Deliver digital and AI e-learning modules for refugees and MSMEs on web and mobile devices"
    ]
  },
  {
    title: "MSME Data",
    description: "MSME data intelligence: a profiling database that tracks refugee and host-community MSMEs to identify sector gaps, support policy decisions, improve targeting, and drive long-term sustainability.",
    icon: "bar-chart",
    features: [
      "Profile refugee and MSME enterprises to understand capacities and needs",
      "Identify sector gaps to guide targeted development interventions",
      "Support policy-making and strategic targeting with real-time analytics"
    ]
  }
]

// Map both the previous service names and the new Core Solutions names to the
// updated entries above, so the section shows the new titles and AI offering
// even before an existing database is re-seeded.
const previousTitles = ["Quality Readiness Academy", "Digital Compliance Platform", "MSME Data Intelligence"]
const updatedServiceByTitle = new Map<string, (typeof fallbackServices)[number]>()
fallbackServices.forEach((service, index) => {
  updatedServiceByTitle.set(service.title, service)
  const previousTitle = previousTitles[index]
  if (previousTitle) updatedServiceByTitle.set(previousTitle, service)
})

export default function Services() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const { data: apiServices } = trpc.public.services.list.useQuery()

  // Exactly three core solutions are presented in this section.
  const displayServices = (apiServices && apiServices.length > 0
    ? apiServices.map((s) => {
        const updated = updatedServiceByTitle.get(s.title)
        if (updated) return updated
        return {
          title: s.title,
          description: s.description || '',
          icon: s.icon || 'code',
          features: Array.isArray(s.features) ? (s.features as string[]) : [],
        }
      })
    : fallbackServices).slice(0, 3)

  return (
    <section id="services" className="relative py-16 sm:py-24 lg:py-32 bg-white">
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
              What We Do
            </span>
            <h2 className="heading-lg text-[#0f172a] mb-4">
              Our Core <span className="gradient-text">Solutions</span>
            </h2>
            <p className="text-[#334155] max-w-2xl mx-auto">
              We provide three core solutions: Quality Readiness, Digital Solutions powered by Artificial Intelligence (AI), and MSME Data. These solutions train and empower refugees and host-community MSMEs to build sustainable businesses.
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayServices.map((service, index) => {
              const IconComponent = iconMap[service.icon] || Code
              return (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className={`glass-card flex h-full flex-col p-6 cursor-pointer transition-all duration-500 ${
                    hoveredIndex === index
                      ? 'border-[#0ea5e9]/40 bg-[#0ea5e9]/5 scale-[1.02] shadow-md shadow-sky-100/50'
                      : 'hover:border-slate-200'
                  } ${index === 2 && displayServices.length === 3 ? 'sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-md lg:col-span-1 lg:max-w-none' : ''}`}
                >
                  <div
                    className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center mb-4 transition-all duration-500 ${
                      hoveredIndex === index
                        ? 'bg-gradient-to-br from-[#0ea5e9] to-[#2563eb]'
                        : 'bg-slate-100'
                    }`}
                  >
                    <IconComponent
                      className={`w-6 h-6 transition-colors duration-500 ${
                        hoveredIndex === index ? 'text-white' : 'text-[#0ea5e9]'
                      }`}
                    />
                  </div>

                  <h3 className="text-[#0f172a] font-semibold text-lg mb-2">{service.title}</h3>
                  <p className="text-[#475569] text-sm leading-relaxed mb-4">{service.description}</p>

                  {'features' in service && service.features && service.features.length > 0 && (
                    <ul className="space-y-1.5 mb-4 flex-1">
                      {(service.features as string[]).slice(0, 3).map((feature: string) => (
                        <li key={feature} className="flex items-start gap-2 text-xs text-[#475569]">
                          <div className="w-1 h-1 shrink-0 mt-1.5 rounded-full bg-[#0ea5e9]" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div
                    className={`flex items-center gap-2 text-sm font-medium transition-all duration-300 ${
                      hoveredIndex === index ? 'text-[#0ea5e9] opacity-100' : 'text-[#64748b] opacity-0'
                    }`}
                  >
                    Learn More
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

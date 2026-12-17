import { motion } from 'framer-motion'
import { BookOpen, Coins, Award, FileCheck2, ShoppingBag, Briefcase, ChevronRight } from 'lucide-react'

const steps = [
  {
    icon: BookOpen,
    title: 'Train',
    description: 'Training refugees in digital literacy, bookkeeping, and technical standards through bespoke business transformation skilling.',
    color: 'from-amber-400 to-orange-500',
    shadowColor: 'rgba(245, 158, 11, 0.2)'
  },
  {
    icon: Coins,
    title: 'Finance',
    description: 'Connecting trained, certified refugee and host-community MSMEs to growth capital and equipment financing partners.',
    color: 'from-emerald-400 to-teal-500',
    shadowColor: 'rgba(16, 185, 129, 0.2)'
  },
  {
    icon: Award,
    title: 'Certify',
    description: 'Guiding enterprise readiness for official standard compliance and Q-Mark acquisition.',
    color: 'from-sky-400 to-blue-500',
    shadowColor: 'rgba(14, 165, 233, 0.2)'
  },
  {
    icon: FileCheck2,
    title: 'Formalize',
    description: 'Establishing governance, structured business processes, and occupational health and safety protocols.',
    color: 'from-indigo-400 to-violet-500',
    shadowColor: 'rgba(99, 102, 241, 0.2)'
  },
  {
    icon: ShoppingBag,
    title: 'Access Markets',
    description: 'Linking standardized, compliant, and quality-assured MSMEs with larger corporate buyers and networks.',
    color: 'from-purple-400 to-fuchsia-500',
    shadowColor: 'rgba(168, 85, 247, 0.2)'
  },
  {
    icon: Briefcase,
    title: 'Create Jobs',
    description: 'Fostering repeatable scaling that generates decent employment opportunities and long-term sustainability.',
    color: 'from-rose-400 to-pink-500',
    shadowColor: 'rgba(244, 63, 94, 0.2)'
  }
]

export default function Pathway() {
  return (
    <section id="pathway" className="relative py-16 sm:py-24 lg:py-32 bg-white overflow-hidden">
      <div className="section-padding">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12 sm:mb-16 lg:mb-20"
          >
            <span className="text-[#0ea5e9] text-sm font-medium uppercase tracking-wider mb-4 block">
              Refugee Training & SME Development Pathway
            </span>
            <h2 className="heading-lg text-[#0f172a] mb-4">
              Our Complete <span className="gradient-text">Pathway to Scale</span>
            </h2>
            <p className="text-[#334155] max-w-2xl mx-auto text-body">
              For refugees and host-community entrepreneurs, IBC maps a complete, repeatable pathway from
              training and skilling to certification, finance, markets, and sustainable job creation.
            </p>
          </motion.div>

          <div className="relative">
            {/* Visual connector line on large screens */}
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-amber-200 via-sky-200 to-rose-200 -translate-y-1/2 hidden xl:block z-0" />

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-6 relative z-10">
              {steps.map((step, index) => {
                const IconComponent = step.icon
                return (
                  <motion.div
                    key={step.title}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ y: -8 }}
                    className="glass-card p-6 flex flex-col items-center text-center group hover:border-slate-300 transition-all duration-300 relative"
                    style={{
                      boxShadow: `0 10px 30px -10px ${step.shadowColor}`
                    }}
                  >
                    {/* Circle badge with step number */}
                    <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-[#475569] group-hover:bg-[#0ea5e9] group-hover:text-white transition-colors duration-300 shadow-sm border border-slate-200/50">
                      0{index + 1}
                    </div>

                    {/* Animated Step Icon */}
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white mb-6 shadow-md transform group-hover:scale-110 transition-transform duration-300`}>
                      <IconComponent className="w-6 h-6" />
                    </div>

                    {/* Step Title */}
                    <h3 className="text-[#0f172a] font-bold text-lg mb-3 flex items-center gap-1">
                      {step.title}
                    </h3>

                    {/* Description */}
                    <p className="text-[#475569] text-xs leading-relaxed flex-1">
                      {step.description}
                    </p>

                    {/* Mobile/Tablet Connector Arrow */}
                    {index < steps.length - 1 && (
                      <div className="absolute right-[-15px] top-1/2 -translate-y-1/2 hidden xl:block z-20">
                        <ChevronRight className="w-6 h-6 text-[#94a3b8] animate-pulse" />
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

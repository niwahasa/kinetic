import { motion } from 'framer-motion'
import { CheckCircle2, BookOpen, ShieldCheck, Database, TrendingUp, Coins, Award } from 'lucide-react'

const reasons = [
  { icon: BookOpen, text: 'Customized training curricula for refugees, licensed with international bodies' },
  { icon: ShieldCheck, text: 'End-to-end digital compliance tracking and score generation' },
  { icon: Database, text: 'Data intelligence to profile refugee and MSME enterprises and map sector gaps' },
  { icon: TrendingUp, text: 'Holistic growth pathway linking refugee training directly to job creation' },
  { icon: Coins, text: 'Strategic linkages to funding, subsidies, and equipment financing' },
  { icon: Award, text: 'Strong alignment with national regulators (UNBS, UIRI)' },
]

export default function WhyChooseUs() {
  return (
    <section className="relative py-16 sm:py-24 lg:py-32 bg-[#f0f9ff] overflow-hidden">
      <div className="section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3]">
                <img
                  src="/portfolio-4.jpg"
                  alt="Technology infrastructure"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/80 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="glass-card p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] flex items-center justify-center">
                        <span className="text-white font-bold">K</span>
                      </div>
                      <div>
                        <p className="text-[#0f172a] font-semibold">Trusted Partner</p>
                        <p className="text-[#475569] text-sm">150+ successful projects</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 w-24 h-24 border border-[#0ea5e9]/20 rounded-full" />
              <div className="absolute -bottom-4 -left-4 w-16 h-16 border border-[#0ea5e9]/10 rounded-full" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <span className="text-[#0ea5e9] text-sm font-medium uppercase tracking-wider mb-4 block">
                Why Choose Us
              </span>
              <h2 className="heading-lg text-[#0f172a] mb-6">
                The <span className="gradient-text">IBC</span> Advantage
              </h2>
              <p className="text-[#334155] mb-10 leading-relaxed">
                We combine technical innovation, international curriculum partnerships, and deep regulatory expertise
                to train and empower refugees and MSMEs, establishing repeatable processes for growing and scaling
                sustainable enterprises.
              </p>

              <div className="space-y-5">
                {reasons.map((reason, index) => (
                  <motion.div
                    key={reason.text}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="flex items-center gap-4 group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#0ea5e9]/10 flex items-center justify-center shrink-0 group-hover:bg-[#0ea5e9]/20 transition-colors">
                      <CheckCircle2 className="w-5 h-5 text-[#0ea5e9]" />
                    </div>
                    <div className="flex items-center gap-3">
                      <reason.icon className="w-5 h-5 text-[#475569]/50" />
                      <span className="text-[#334155] group-hover:text-[#0f172a] transition-colors">
                        {reason.text}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Factory, Laptop, ShieldCheck, ShieldAlert, CheckCircle2, UserCheck, HelpCircle } from 'lucide-react'

const partnershipsData = [
  {
    id: 'light-manufacturing',
    sector: 'Light Manufacturing',
    icon: Factory,
    partners: ['NSSF', 'UIRI'],
    interventions: [
      'Provide practical technical skills to Small & Growing Businesses (SGBs) in Light Manufacturing.',
      'Facilitate access to Common User Facilities (CUFs) for shared production.',
      'Coordinate and ensure availability of a team of technicians to provide skilling and support.'
    ],
    impact: 'Small and growing businesses gain practical technical skills, access to shared production facilities, and expert support, enabling them to improve product quality, increase production capacity, create jobs, and compete more effectively in the market.',
    valueProp: 'IBC co-designs and manages the technical curriculum, mapping TVET capabilities and deploying certified field technicians to monitor equipment utilization and skilling competency.',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200'
  },
  {
    id: 'digital-skilling',
    sector: 'Digital Skilling',
    icon: Laptop,
    partners: ['FCA', 'NSSF'],
    interventions: [
      "Boost Finn Church Aid's (FCA) digital skilling component in refugee hosting communities and urban refugees.",
      'Provide access to multimedia training facilities and digital toolkits.',
      'Deliver artificial intelligence (AI) short courses tailored for micro-enterprises.'
    ],
    impact: 'Refugees and host community entrepreneurs strengthen their digital and AI skills, improving access to online business opportunities, increasing productivity, enhancing employability and supporting the growth of digitally enabled enterprises.',
    valueProp: 'IBC licenses its localized e-learning modules, tracking curriculum completion and certifying digital competency through the Digital Compliance Platform.',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200'
  },
  {
    id: 'compliance',
    sector: 'Compliance Guidance',
    icon: ShieldCheck,
    partners: ['NSSF', 'UNBS', 'UIRI'],
    interventions: [
      'Conduct sensitization workshops on guidelines required for UNBS Q-Mark acquisition.',
      'Provide access to facilities with analytical laboratories for testing services.',
      'Guide SGBs directly on aligning their operations with UNBS standards.',
      'Ensure plant and machinery designs are in line with standards requirements.'
    ],
    impact: 'Businesses become better aligned with national quality and safety standards, improving their chances of obtaining certification, accessing new markets, reducing compliance risks and building greater customer trust.',
    valueProp: 'IBC coordinates the compliance pathway, acting as the intermediary to translate complex UNBS standards into actionable checklists on our Digital Compliance Platform.',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-200'
  },
  {
    id: 'risk-mitigation',
    sector: 'Business Risk Mitigation',
    icon: ShieldAlert,
    partners: ['NSSF Hi-Innovator', 'DFCU YEELD', 'UIRI'],
    interventions: [
      'Validate plant and machinery design and safety requirements before purchase.',
      "Provide specialized insurance services to cover risks associated with plant, machinery, and workman's compensation.",
      'Deliver Occupational Health and Safety (OHS) audits and program implementation.'
    ],
    impact: 'Businesses operate with reduced financial and operational risks through proper machinery planning, insurance coverage, and occupational health and safety measures, resulting in improved business continuity, worker protection and long-term sustainability.',
    valueProp: 'IBC designs OHS frameworks, coordinates insurance underwriting packages, and audits machinery setups to ensure safety compliance and mitigate operational risks.',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200'
  }
]

export default function Partnerships() {
  // Open on Digital Skilling so refugee training is prominent when the section loads.
  const [activeTab, setActiveTab] = useState('digital-skilling')
  const [searchQuery, setSearchQuery] = useState('')

  const activeData = partnershipsData.find((p) => p.id === activeTab) || partnershipsData[0]

  // Filter for search across all sectors, partners, and interventions
  const filteredData = partnershipsData.filter((item) => {
    const matchesSearch =
      item.sector.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.partners.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.interventions.some((i) => i.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesSearch
  })

  return (
    <section id="partnerships" className="relative py-16 sm:py-24 lg:py-32 bg-[#f0f9ff]">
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
              Co-Designed Programs
            </span>
            <h2 className="heading-lg text-[#0f172a] mb-4">
              Strategic <span className="gradient-text">Partnerships & Interventions</span>
            </h2>
            <p className="text-[#334155] max-w-2xl mx-auto text-body">
              We collaborate with reputable national and international organizations to deliver
              targeted sectoral interventions, starting with digital skilling for refugees in
              refugee-hosting communities, that train and empower refugees and MSMEs to scale sustainably.
            </p>
          </motion.div>

          {/* Interactive Layout with Tabs and Search */}
          <div className="mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full md:max-w-xs">
              <input
                type="text"
                placeholder="Search partnerships..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-sky-100 rounded-full px-5 py-2.5 text-[#0f172a] placeholder:text-[#64748b] text-sm focus:outline-none focus:border-[#0ea5e9]/50 focus:ring-1 focus:ring-[#0ea5e9]/50 transition-all shadow-sm shadow-sky-100/10"
              />
            </div>

            {/* Tab buttons */}
            <div className="flex flex-wrap gap-2 w-full md:w-auto justify-center">
              {partnershipsData.map((tab) => {
                const TabIcon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'bg-[#0ea5e9] text-white border-[#0ea5e9] shadow-md shadow-sky-500/20'
                        : 'bg-white text-[#475569] border-sky-100 hover:bg-slate-50 hover:text-[#0f172a]'
                    }`}
                  >
                    <TabIcon className="w-4 h-4" />
                    {tab.sector}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Active Tab Panel with Animations */}
          <div className="relative min-h-[380px] mb-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="grid lg:grid-cols-12 gap-8 glass-card p-5 sm:p-8 lg:p-10 border border-sky-100/70"
              >
                {/* Left content: Partners & Interventions */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[#64748b] text-xs font-semibold uppercase tracking-wider">
                      Strategic Partners:
                    </span>
                    {activeData.partners.map((partner) => (
                      <span
                        key={partner}
                        className={`px-3 py-1 text-xs font-bold rounded-full border ${activeData.badgeColor}`}
                      >
                        {partner}
                      </span>
                    ))}
                  </div>

                  <div>
                    <h3 className="text-[#0f172a] font-bold text-xl mb-4 flex items-center gap-2 border-b border-sky-50 pb-2">
                      <CheckCircle2 className="w-5 h-5 text-[#0ea5e9]" />
                      Core Interventions
                    </h3>
                    <ul className="space-y-3.5">
                      {activeData.interventions.map((intervention) => (
                        <li key={intervention} className="flex items-start gap-3 text-sm text-[#334155]">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#0ea5e9] mt-2 shrink-0 animate-pulse" />
                          <span className="leading-relaxed">{intervention}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Right content: Impact and IBC Value Prop */}
                <div className="lg:col-span-5 flex flex-col gap-6 lg:border-l lg:border-sky-100/50 lg:pl-8">
                  <div className="bg-slate-50/50 p-5 rounded-xl border border-slate-100">
                    <h4 className="text-[#475569] font-bold text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#0ea5e9]" />
                      Direct SME Impact
                    </h4>
                    <p className="text-[#334155] text-xs leading-relaxed">{activeData.impact}</p>
                  </div>

                  <div className="bg-[#0ea5e9]/5 p-5 rounded-xl border border-[#0ea5e9]/10">
                    <h4 className="text-[#0ea5e9] font-bold text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4" />
                      IBC Value Proposition
                    </h4>
                    <p className="text-[#334155] text-xs leading-relaxed font-medium">
                      {activeData.valueProp}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Search Result Overview Grid - displays when search query is active */}
          {searchQuery && (
            <div className="mt-8 border-t border-sky-100 pt-8">
              <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-4">
                Search Results ({filteredData.length})
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                {filteredData.map((item) => (
                  <div key={item.id} className="glass-card p-6 bg-white">
                    <div className="flex items-center gap-2 mb-3">
                      <item.icon className="w-5 h-5 text-[#0ea5e9]" />
                      <h4 className="text-[#0f172a] font-bold">{item.sector}</h4>
                    </div>
                    <p className="text-[#64748b] text-xs mb-3">
                      Partners: {item.partners.join(', ')}
                    </p>
                    <p className="text-[#334155] text-xs leading-relaxed line-clamp-3">
                      {item.interventions.join(' ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

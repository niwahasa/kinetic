import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { trpc } from '@/providers/trpc'

type Category = 'all' | 'web' | 'mobile' | 'ai' | 'networking' | 'security'

const categories: { label: string; value: Category }[] = [
  { label: 'All', value: 'all' },
  { label: 'Web', value: 'web' },
  { label: 'Mobile', value: 'mobile' },
  { label: 'AI', value: 'ai' },
  { label: 'Networking', value: 'networking' },
  { label: 'Security', value: 'security' },
]

const fallbackProjects = [
  { id: 1, title: 'MSME Readiness Portal', category: 'web', image: '/portfolio-1.jpg', clientName: 'NSSF Hi-Innovator', technologies: ['React', 'Hono', 'MySQL'] },
  { id: 2, title: 'Quality Readiness Academy App', category: 'mobile', image: '/portfolio-2.jpg', clientName: 'FCA & NSSF', technologies: ['React Native', 'Expo', 'SQLite'] },
  { id: 3, title: 'SME Sector Gap Intelligence', category: 'ai', image: '/portfolio-3.jpg', clientName: 'Uganda Industrial Research Institute', technologies: ['Python', 'Pandas', 'FastAPI'] },
  { id: 4, title: 'Common User Facility Access System', category: 'networking', image: '/portfolio-4.jpg', clientName: 'NSSF & UIRI', technologies: ['Node.js', 'WebSockets', 'Redis'] },
  { id: 5, title: 'National Quality Compliance Database', category: 'security', image: '/portfolio-5.jpg', clientName: 'Uganda National Bureau of Standards', technologies: ['Express', 'OAuth 2.0', 'Docker'] },
]

const portfolioImages: Record<string, string> = {
  'MSME Readiness Portal': '/portfolio-1.jpg',
  'Quality Readiness Academy App': '/portfolio-2.jpg',
  'SME Sector Gap Intelligence': '/portfolio-3.jpg',
  'Common User Facility Access System': '/portfolio-4.jpg',
  'National Quality Compliance Database': '/portfolio-5.jpg',
}

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState<Category>('all')
  const { data: apiPortfolio } = trpc.public.portfolio.list.useQuery()

  const projects = apiPortfolio && apiPortfolio.length > 0
    ? apiPortfolio.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        image: portfolioImages[p.title] || `/portfolio-${(p.id % 5) + 1}.jpg`,
        clientName: p.clientName || '',
        technologies: Array.isArray(p.technologies) ? p.technologies : [],
      }))
    : fallbackProjects

  const filtered = activeCategory === 'all'
    ? projects
    : projects.filter((p) => p.category === activeCategory)

  return (
    <section id="portfolio" className="relative py-16 sm:py-24 lg:py-32 bg-white">
      <div className="section-padding">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <span className="text-[#0ea5e9] text-sm font-medium uppercase tracking-wider mb-4 block">
              Our Work
            </span>
            <h2 className="heading-lg text-[#0f172a] mb-4">
              Selected <span className="gradient-text">Projects</span>
            </h2>
            <p className="text-[#334155] max-w-2xl mx-auto">
              A showcase of our work training and empowering refugees and MSMEs with innovative solutions across industries.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-2 mb-12"
          >
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setActiveCategory(cat.value)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeCategory === cat.value
                    ? 'bg-[#0ea5e9] text-white shadow-sm shadow-sky-500/20'
                    : 'bg-slate-100 text-[#475569] hover:bg-slate-200 hover:text-[#0f172a]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </motion.div>

          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.4 }}
                  className="group relative rounded-2xl overflow-hidden cursor-pointer shadow-sm border border-slate-100"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/40 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-500" />

                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-3 py-1 rounded-full bg-[#0ea5e9]/20 text-[#0ea5e9] text-xs font-medium uppercase">
                        {project.category}
                      </span>
                    </div>
                    <h3 className="text-white font-semibold text-xl mb-1 group-hover:text-[#0ea5e9] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-slate-300 text-sm mb-3">{project.clientName}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {(project.technologies as string[]).slice(0, 3).map((tech: string) => (
                        <span key={tech} className="text-xs text-slate-300 bg-white/10 px-2 py-0.5 rounded">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 shadow-lg">
                    <ExternalLink className="w-4 h-4 text-[#0ea5e9]" />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

import { motion } from 'framer-motion'
import { Linkedin, Mail } from 'lucide-react'
import { trpc } from '@/providers/trpc'

const fallbackTeam = [
  {
    name: "Mr. Max Mugarura",
    position: "Director",
    bio: "Coordinates the Business Transformation Training curriculum and partnerships with international standards bodies.",
    photo: '/staff-2.jpg',
    linkedin: 'https://linkedin.com',
    email: 'max@inskillconsultants.com',
  },
  {
    name: "Mr. Mugisha Emmanuel",
    position: "Technical Director",
    bio: "AI expert specializing in scaling digital compliance platforms and data intelligence architectures for MSMEs.",
    photo: '/emma.jpeg',
    linkedin: 'https://linkedin.com',
    email: 'emmanuel@inskillconsultants.com',
  },
]

const fallbackByName = new Map(
  fallbackTeam.map((member) => [member.name, member]),
)

const teamOrderByName = new Map(
  fallbackTeam.map((member, index) => [member.name, index]),
)

export default function Team() {
  const { data: apiStaff } = trpc.public.staff.list.useQuery()

  const teamMembers = apiStaff && apiStaff.length > 0
    ? apiStaff
        // Simon is removed from this section, even if an existing DB row still returns him.
        .filter((s) => !s.name.toLowerCase().includes('simon matama'))
        .slice(0, fallbackTeam.length)
        .map((s) => {
          const fallback = fallbackByName.get(s.name)
          return {
            name: s.name,
            // Prefer the updated fallback title/bio/photo so a not-yet-reseeded DB row
            // cannot revert Max's Director title or Emmanuel's AI-expert bio/photo.
            position: fallback?.position || s.position,
            bio: fallback?.bio || s.bio || '',
            photo: fallback?.photo || s.photo || '/staff-2.jpg',
            linkedin: s.linkedin || fallback?.linkedin || '#',
            email: s.email || fallback?.email || '',
          }
        })
        .sort(
          (a, b) =>
            (teamOrderByName.get(a.name) ?? fallbackTeam.length) -
            (teamOrderByName.get(b.name) ?? fallbackTeam.length),
        )
    : fallbackTeam

  return (
    <section id="team" className="relative py-16 sm:py-24 lg:py-32 bg-[#f0f9ff]">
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
              Our Team
            </span>
            <h2 className="heading-lg text-[#0f172a] mb-4">
              Meet the <span className="gradient-text">Experts</span>
            </h2>
            <p className="text-[#334155] max-w-2xl mx-auto">
              A collective of designers, engineers, and dreamers dedicated to training and
              empowering refugees and MSMEs through exceptional technology solutions.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {teamMembers.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group h-full"
              >
                <div className="glass-card h-full overflow-hidden hover:border-[#0ea5e9]/30 transition-all duration-500">
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/60 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-[#0ea5e9] hover:text-white transition-all"
                      >
                        <Linkedin className="w-4 h-4" />
                      </a>
                      <a
                        href={`mailto:${member.email}`}
                        className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-[#0ea5e9] hover:text-white transition-all"
                      >
                        <Mail className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-[#0f172a] font-semibold text-lg mb-1">{member.name}</h3>
                    <p className="text-[#0ea5e9] text-sm font-medium mb-2">{member.position}</p>
                    <p className="text-[#475569] text-sm leading-relaxed">{member.bio}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

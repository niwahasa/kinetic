import { motion } from 'framer-motion'
import { ArrowRight, Calendar, Clock } from 'lucide-react'
import { Link } from 'react-router'
import { trpc } from '@/providers/trpc'

const fallbackPosts = [
  {
    id: 1,
    title: 'The Future of AI in African Business',
    slug: 'future-of-ai-african-business',
    excerpt: 'Exploring how artificial intelligence is transforming businesses across the African continent.',
    image: '/portfolio-3.jpg',
    category: 'AI',
    date: '2026-05-15',
    readTime: '5 min read',
  },
  {
    id: 2,
    title: 'Cybersecurity Best Practices for 2026',
    slug: 'cybersecurity-best-practices-2026',
    excerpt: 'Essential security measures every business should implement to protect their digital assets.',
    image: '/portfolio-5.jpg',
    category: 'Security',
    date: '2026-05-10',
    readTime: '7 min read',
  },
  {
    id: 3,
    title: 'Cloud Migration Strategies for SMEs',
    slug: 'cloud-migration-strategies-smes',
    excerpt: 'A practical guide to moving your business infrastructure to the cloud efficiently.',
    image: '/portfolio-4.jpg',
    category: 'Cloud',
    date: '2026-05-05',
    readTime: '6 min read',
  },
]

export default function BlogPreview() {
  const { data } = trpc.public.blog.list.useQuery({ page: 1, limit: 3 })

  const posts = data?.posts && data.posts.length > 0
    ? data.posts.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt || '',
      image: p.image || '/portfolio-3.jpg',
      category: p.category || 'Technology',
      date: p.publishedAt ? new Date(p.publishedAt).toISOString().split('T')[0] : '2026-06-01',
      readTime: '5 min read',
    }))
    : fallbackPosts

  return (
    <section className="relative py-16 sm:py-24 lg:py-32 bg-[#f0f9ff]">
      <div className="section-padding">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-12"
          >
            <div>
              <span className="text-[#0ea5e9] text-sm font-medium uppercase tracking-wider mb-4 block">
                From the Blog
              </span>
              <h2 className="heading-lg text-[#0f172a]">
                Latest <span className="gradient-text">Insights</span>
              </h2>
            </div>
            <Link
              to="/blog"
              className="flex items-center gap-2 text-[#0ea5e9] hover:text-[#2563eb] text-sm font-medium transition-colors group"
            >
              View All Articles
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, index) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link to={`/blog/${post.slug}`} className="group block">
                  <div className="glass-card overflow-hidden hover:border-[#0ea5e9]/30 hover:shadow-lg hover:shadow-sky-100/50 transition-all duration-500">
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="px-3 py-1 rounded-full bg-[#0ea5e9]/10 text-[#0ea5e9] text-xs font-medium">
                          {post.category}
                        </span>
                        <div className="flex items-center gap-1 text-[#64748b] text-xs">
                          <Calendar className="w-3 h-3" />
                          {post.date}
                        </div>
                      </div>
                      <h3 className="text-[#0f172a] font-semibold text-lg mb-2 group-hover:text-[#0ea5e9] transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-[#475569] text-sm leading-relaxed line-clamp-2 mb-4">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center gap-1 text-[#64748b] text-xs">
                        <Clock className="w-3 h-3" />
                        {post.readTime}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

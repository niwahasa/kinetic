import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, ArrowRight, Search } from 'lucide-react'
import { Link } from 'react-router'
import { trpc } from '@/providers/trpc'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PartnerLogos from '@/sections/PartnerLogos'

const categories = ['All', 'AI', 'Security', 'Cloud', 'Development', 'Business']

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

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const { data } = trpc.public.blog.list.useQuery({ page: 1, limit: 20 })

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

  const filtered = posts.filter((p) => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main className="pt-20 sm:pt-24 pb-12 sm:pb-16">
        <div className="section-padding max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <span className="text-[#0ea5e9] text-sm font-medium uppercase tracking-wider mb-4 block">
              Our Blog
            </span>
            <h1 className="heading-lg text-[#fffdf5] mb-4">
              Technology <span className="gradient-text">Insights</span>
            </h1>
            <p className="text-[#d6cbab] max-w-2xl mx-auto">
              Stay updated with the latest trends, tips, and insights from the world of technology.
            </p>
          </motion.div>

          <div className="flex flex-col sm:flex-row items-center gap-4 mb-10">
            <div className="relative flex-1 w-full max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#d6cbab]/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="w-full bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-2.5 text-[#fffdf5] placeholder:text-[#d6cbab]/30 focus:outline-none focus:border-[#0ea5e9]/50 transition-colors text-sm"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                    activeCategory === cat
                      ? 'bg-[#0ea5e9] text-[#0a0a0a]'
                      : 'bg-white/5 text-[#d6cbab] hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((post, index) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link to={`/blog/${post.slug}`} className="group block">
                  <div className="dark-card-hover overflow-hidden">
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
                        <div className="flex items-center gap-1 text-[#d6cbab]/50 text-xs">
                          <Calendar className="w-3 h-3" />
                          {post.date}
                        </div>
                      </div>
                      <h3 className="text-[#fffdf5] font-semibold text-lg mb-2 group-hover:text-[#0ea5e9] transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-[#d6cbab]/60 text-sm leading-relaxed line-clamp-2 mb-4">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-[#d6cbab]/40 text-xs">
                          <Clock className="w-3 h-3" />
                          {post.readTime}
                        </div>
                        <span className="text-[#0ea5e9] text-sm font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          Read More
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-[#d6cbab]/60">No articles found matching your criteria.</p>
            </div>
          )}
        </div>
      </main>
      <PartnerLogos />
      <Footer />
    </div>
  )
}

import { useParams, Link } from 'react-router'
import { motion } from 'framer-motion'
import { Calendar, Clock, ArrowLeft, Tag } from 'lucide-react'
import { trpc } from '@/providers/trpc'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PartnerLogos from '@/sections/PartnerLogos'

const fallbackPost = {
  title: 'The Future of AI in African Business',
  slug: 'future-of-ai-african-business',
  excerpt: 'Exploring how artificial intelligence is transforming businesses across the African continent.',
  content: `Artificial Intelligence is rapidly transforming the business landscape across Africa. From automated customer service to predictive analytics, AI technologies are helping companies of all sizes improve efficiency and drive growth.

In Uganda and the broader East African region, we're seeing a surge in AI adoption across multiple sectors. Financial institutions are using machine learning for fraud detection and credit scoring. Agricultural companies are leveraging AI-powered analytics to optimize crop yields. Healthcare providers are implementing AI diagnostic tools to improve patient outcomes.

The key to successful AI implementation lies in understanding your business needs and choosing the right technologies. At Inskill Business Consultants, we work closely with our clients to develop custom digital compliance and AI-driven data intelligence solutions that deliver real, measurable results.

As we look to the future, the potential for AI in Africa is enormous. With a young, tech-savvy population and growing digital infrastructure, the continent is poised to become a global leader in AI innovation.`,
  image: '/portfolio-3.jpg',
  category: 'AI',
  date: '2026-05-15',
  readTime: '5 min read',
}

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: apiPost } = trpc.public.blog.getBySlug.useQuery(
    { slug: slug || '' },
    { enabled: !!slug }
  )

  const post = apiPost
    ? {
        title: apiPost.title,
        slug: apiPost.slug,
        excerpt: apiPost.excerpt || '',
        content: apiPost.content || apiPost.excerpt || '',
        image: apiPost.image || '/portfolio-3.jpg',
        category: apiPost.category || 'Technology',
        date: apiPost.publishedAt
          ? new Date(apiPost.publishedAt).toISOString().split('T')[0]
          : '2026-06-01',
        readTime: '5 min read',
      }
    : fallbackPost

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main className="pt-20 sm:pt-24 pb-12 sm:pb-16">
        <div className="section-padding max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-[#d6cbab] hover:text-[#0ea5e9] text-sm mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Blog
            </Link>

            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 rounded-full bg-[#0ea5e9]/10 text-[#0ea5e9] text-xs font-medium flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  {post.category}
                </span>
                <div className="flex items-center gap-1 text-[#d6cbab]/50 text-xs">
                  <Calendar className="w-3 h-3" />
                  {post.date}
                </div>
                <div className="flex items-center gap-1 text-[#d6cbab]/50 text-xs">
                  <Clock className="w-3 h-3" />
                  {post.readTime}
                </div>
              </div>
              <h1 className="heading-lg text-[#fffdf5] mb-4">{post.title}</h1>
              <p className="text-[#d6cbab] text-lg">{post.excerpt}</p>
            </div>

            <div className="aspect-[21/9] rounded-2xl overflow-hidden mb-10">
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="dark-card p-8 lg:p-10">
              <div className="prose prose-invert max-w-none">
                {post.content.split('\n\n').map((paragraph, i) => (
                  <p key={i} className="text-[#d6cbab] leading-relaxed mb-4">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </main>
      <PartnerLogos />
      <Footer />
    </div>
  )
}

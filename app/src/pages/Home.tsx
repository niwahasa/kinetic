import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PartnerLogos from '@/sections/PartnerLogos'
import Hero from '@/sections/Hero'
import About from '@/sections/About'
import Pathway from '@/sections/Pathway'
import Services from '@/sections/Services'
import Partnerships from '@/sections/Partnerships'
import WhyChooseUs from '@/sections/WhyChooseUs'
import Team from '@/sections/Team'
import Portfolio from '@/sections/Portfolio'
import Gallery from '@/sections/Gallery'
import Testimonials from '@/sections/Testimonials'
import BlogPreview from '@/sections/BlogPreview'
import Contact from '@/sections/Contact'

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f0f9ff]">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Pathway />
        <Services />
        <Partnerships />
        <WhyChooseUs />
        <Portfolio />
        <Gallery />
        <Team />
        <Testimonials />
        <BlogPreview />
        <Contact />
      </main>
      <PartnerLogos />
      <Footer />
    </div>
  )
}

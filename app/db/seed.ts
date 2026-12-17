import { getDb } from "../server/queries/connection";
import { services, staff, portfolio, galleryPhotos, testimonials, siteSettings } from "./schema";

async function seed() {
  const db = getDb();

  // Seed services
  await db.delete(services);
  await db.insert(services).values([
    {
      title: "Quality Readiness",
      slug: "quality-readiness",
      description: "Bespoke Business Transformation Training and online certification licensing through the Quality Readiness Academy for refugee and host-community SMEs, in partnership with TVETs, Incubators, and international bodies.",
      icon: "brain",
      features: JSON.stringify([
        "Online certification curriculum covering product development and certification",
        "Curriculum customizations to suit the local market with international partners",
        "Licensing training institutions and partners to reduce delivery costs"
      ]),
      order: 1,
    },
    {
      title: "Digital Solutions",
      slug: "digital-solutions",
      description: "Artificial Intelligence (AI)-powered web and mobile solutions, including the Digital Compliance Platform, to train refugees digitally, track MSME readiness, manage certification journeys, monitor regulatory compliance, and calculate compliance scores.",
      icon: "laptop",
      features: JSON.stringify([
        "Track MSME readiness and manage certification journeys step-by-step",
        "Use Artificial Intelligence (AI) for compliance monitoring and instant compliance scores",
        "Deliver digital and AI e-learning modules for refugees and MSMEs on web and mobile devices"
      ]),
      order: 2,
    },
    {
      title: "MSME Data",
      slug: "msme-data",
      description: "MSME data intelligence: a profiling database that tracks refugee and host-community MSMEs to identify sector gaps, support policy decisions, improve targeting, and drive long-term sustainability.",
      icon: "bar-chart",
      features: JSON.stringify([
        "Profile refugee and MSME enterprises to understand capacities and needs",
        "Identify sector gaps to guide targeted development interventions",
        "Support policy-making and strategic targeting with real-time analytics"
      ]),
      order: 3,
    },
  ]);
  console.log("✅ Services seeded");

  // Seed staff
  await db.delete(staff);
  await db.insert(staff).values([
    {
      name: "Mr. Max Mugarura",
      position: "Director",
      bio: "Coordinates the Business Transformation Training curriculum and partnerships with international standards bodies.",
      photo: "/staff-2.jpg",
      linkedin: "https://linkedin.com",
      email: "max@inskillconsultants.com",
      order: 1,
    },
    {
      name: "Mr. Mugisha Emmanuel",
      position: "Technical Director",
      bio: "AI expert specializing in scaling digital compliance platforms and data intelligence architectures for MSMEs.",
      photo: "/emma.jpeg",
      linkedin: "https://linkedin.com",
      email: "emmanuel@inskillconsultants.com",
      order: 2,
    },
  ]);
  console.log("✅ Staff seeded");

  // Seed gallery photos only when empty, so re-running the seed never
  // deletes photos an administrator has uploaded since.
  const existingGalleryPhotos = await db.select().from(galleryPhotos).limit(1);
  if (existingGalleryPhotos.length === 0) {
    await db.insert(galleryPhotos).values([
      {
        title: "Facilitating a workshop session",
        description: "Interactive workshop discussion with participants.",
        category: "Training",
        image: "/hero-bg.jpg",
        order: 1,
        isActive: true,
      },
      {
        title: "IBC at the NSSF Hi-Innovator Pitch Day",
        description: "IBC representatives with partners on stage at the pitch day event.",
        category: "Events",
        image: "/staff-1.jpg",
        order: 2,
        isActive: true,
      },
      {
        title: "Presenting at a training session",
        description: "Presenting to participants during a training session.",
        category: "Training",
        image: "/staff-3.jpg",
        order: 3,
        isActive: true,
      },
    ]);
    console.log("✅ Gallery photos seeded");
  }

  // Seed portfolio
  await db.delete(portfolio);
  await db.insert(portfolio).values([
    {
      title: "MSME Readiness Portal",
      slug: "msme-readiness-portal",
      category: "web",
      description: "A web platform designed to track and screen 500+ SGBs on compliance and operational standards.",
      technologies: JSON.stringify(["React", "Hono", "Drizzle", "MySQL"]),
      clientName: "NSSF Hi-Innovator",
      isFeatured: true,
    },
    {
      title: "Quality Readiness Academy App",
      slug: "quality-readiness-academy-app",
      category: "mobile",
      description: "Mobile e-learning and compliance check-list app for entrepreneurs in refugee hosting communities.",
      technologies: JSON.stringify(["React Native", "Expo", "SQLite"]),
      clientName: "FCA & NSSF",
      isFeatured: true,
    },
    {
      title: "SME Sector Gap Intelligence",
      slug: "sme-sector-gap-intelligence",
      category: "ai",
      description: "AI-powered data analytics dashboard identifying investment and skilling gaps across light manufacturing sectors.",
      technologies: JSON.stringify(["Python", "Pandas", "Scikit-Learn", "FastAPI"]),
      clientName: "Uganda Industrial Research Institute",
      isFeatured: true,
    },
    {
      title: "Common User Facility Access System",
      slug: "common-user-facility-access-system",
      category: "networking",
      description: "Shared production scheduling and equipment utilization network for light manufacturing hubs.",
      technologies: JSON.stringify(["Node.js", "WebSockets", "Redis"]),
      clientName: "NSSF & UIRI",
      isFeatured: false,
    },
    {
      title: "National Quality Compliance Database",
      slug: "national-quality-compliance-database",
      category: "security",
      description: "API integration with UNBS for Q-Mark certification tracking and compliance verification.",
      technologies: JSON.stringify(["Express", "JWT", "OAuth 2.0", "Docker"]),
      clientName: "Uganda National Bureau of Standards",
      isFeatured: false,
    },
  ]);
  console.log("✅ Portfolio seeded");

  // Seed testimonials
  await db.delete(testimonials);
  await db.insert(testimonials).values([
    {
      name: "Robert Katureebe",
      position: "Program Manager",
      company: "NSSF Hi-Innovator",
      content: "Partnering with Inskill Business Consultants on the Digital Compliance Platform has streamlined our SME selection. We can now track readiness in real time.",
      rating: 5,
      isActive: true,
    },
    {
      name: "Patricia Tumusiime",
      position: "Director",
      company: "UNBS Compliance Unit",
      content: "The Quality Readiness Academy has significantly reduced the cost of training for Q-Mark acquisition. SMEs are entering testing laboratories better prepared than ever.",
      rating: 5,
      isActive: true,
    },
    {
      name: "Michael Kasule",
      position: "Founder",
      company: "Kasule Light Manufacturing Ltd",
      content: "Through IBC, we accessed shared production facilities, trained our team in digital skills, and secured our UNBS Q-Mark certification. Our production has doubled.",
      rating: 5,
      isActive: true,
    },
  ]);
  console.log("✅ Testimonials seeded");

  // Seed site settings
  await db.delete(siteSettings);
  await db.insert(siteSettings).values([
    { key: "company_name", value: "Inskill Business Consultants" },
    { key: "company_email", value: "info@inskillconsultants.com" },
    { key: "company_phone", value: "+256 700 123 456" },
    { key: "company_address", value: "Plot 42, Kampala Road, Kampala, Uganda" },
    { key: "hero_title", value: "Empowering Refugees Through Training" },
    { key: "hero_subtitle", value: "Inskill Business Consultants (IBC) focuses on training and empowering refugees in refugee-hosting communities and urban settlements, equipping them with digital, business, and quality-certification skills to build sustainable enterprises and livelihoods." },
  ]);
  console.log("✅ Site settings seeded");

  console.log("🌱 Seed complete!");
}

seed().catch(console.error);

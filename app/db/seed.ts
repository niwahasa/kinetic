import { getDb } from "../api/queries/connection";
import { services, staff, portfolio, testimonials, siteSettings } from "./schema";

async function seed() {
  const db = getDb();

  // Seed services
  await db.delete(services);
  await db.insert(services).values([
    {
      title: "Quality Readiness Academy",
      slug: "quality-readiness-academy",
      description: "Bespoke Business Transformation Training and online certification licensing for SMEs, in partnership with TVETs, Incubators, and international bodies.",
      icon: "brain",
      features: JSON.stringify([
        "Online certification curriculum covering product development and certification",
        "Curriculum customizations to suit the local market with international partners",
        "Licensing training institutions and partners to reduce delivery costs"
      ]),
      order: 1,
    },
    {
      title: "Digital Compliance Platform",
      slug: "digital-compliance-platform",
      description: "An end-to-end web and mobile system to track MSME readiness, manage certification journeys, monitor regulatory compliance, and calculate compliance scores.",
      icon: "laptop",
      features: JSON.stringify([
        "Track MSME readiness and manage certification journeys step-by-step",
        "Monitor regulatory compliance and generate instant compliance scores",
        "Provide e-learning modules accessible on web and mobile devices"
      ]),
      order: 2,
    },
    {
      title: "MSME Data Intelligence",
      slug: "msme-data-intelligence",
      description: "A profiling database that tracks MSMEs to identify sector gaps, support policy decisions, improve targeting, and drive long-term sustainability.",
      icon: "bar-chart",
      features: JSON.stringify([
        "Profile enterprises to understand capacities and needs",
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
      name: "Mr. Mugisha Emmanuel",
      position: "Technical Director",
      bio: "Specializes in scaling digital compliance platforms and data intelligence architectures for MSMEs.",
      photo: "/staff-3.jpg",
      linkedin: "https://linkedin.com",
      email: "emmanuel@kineticbusiness.co",
      order: 3,
    },
    {
      name: "Mr. Simon Matama",
      position: "Team Lead",
      bio: "Leads the development of mobile e-learning tools and digital skilling curriculums in host communities.",
      photo: "/staff-1.jpg",
      linkedin: "https://linkedin.com",
      email: "simon@kineticbusiness.co",
      order: 1,
    },
    {
      name: "Mr. Max Mugarura",
      position: "BDS Manager",
      bio: "Coordinates the Business Transformation Training curriculum and partnerships with international standards bodies.",
      photo: "/staff-2.jpg",
      linkedin: "https://linkedin.com",
      email: "max@kineticbusiness.co",
      order: 2,
    },
  ]);
  console.log("✅ Staff seeded");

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
      content: "Partnering with Kinetic Business Solutions on the Digital Compliance Platform has streamlined our SME selection. We can now track readiness in real time.",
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
      content: "Through KBS, we accessed shared production facilities, trained our team in digital skills, and secured our UNBS Q-Mark certification. Our production has doubled.",
      rating: 5,
      isActive: true,
    },
  ]);
  console.log("✅ Testimonials seeded");

  // Seed site settings
  await db.delete(siteSettings);
  await db.insert(siteSettings).values([
    { key: "company_name", value: "Kinetic Business Solutions" },
    { key: "company_email", value: "info@kineticbusiness.co" },
    { key: "company_phone", value: "+256 700 123 456" },
    { key: "company_address", value: "Plot 42, Kampala Road, Kampala, Uganda" },
    { key: "hero_title", value: "Bridging the SME Development Gap" },
    { key: "hero_subtitle", value: "Kinetic Business Solutions (KBS) offers a complete pathway to develop sustainable, digitally-transformed, and certified MSMEs." },
  ]);
  console.log("✅ Site settings seeded");

  console.log("🌱 Seed complete!");
}

seed().catch(console.error);

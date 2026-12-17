// Partner logos shown on top of the footer: heading plus logo icons only
// (no cards/containers and no name labels; names are kept as image alt text).
// Logo files live in public/. Replace them there to update this strip.
const partnerCompanies = [
  { name: 'ITRussia', logo: '/itrussia.png' },
  { name: 'Uganda Industrial Research Institute (UIRI)', logo: '/uirilogo.png' },
]

export default function PartnerLogos() {
  return (
    <section aria-label="Partner companies" className="bg-white pt-4 pb-10 sm:pb-12">
      <div className="section-padding">
        <h4 className="text-[#0f172a] font-semibold text-sm uppercase tracking-wider text-center mb-6">
          Partner Companies
        </h4>
        <div className="flex flex-wrap items-center justify-center gap-x-14 gap-y-8 sm:gap-x-20">
          {partnerCompanies.map((partner) => (
            <img
              key={partner.name}
              src={partner.logo}
              alt={partner.name}
              loading="lazy"
              className="h-12 sm:h-16 w-auto max-w-[220px] object-contain"
            />
          ))}
        </div>
      </div>
    </section>
  )
}

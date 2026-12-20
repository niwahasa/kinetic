const ARTICLE_URL = 'https://itrussia.media/en/article/emmanuel-mugisha-russia-has-made-significant-progress-in-ai'
const POSTER_URL = 'https://cdn2.itrussia.media/uploads/f1822a91-7c3d-497d-a29d-34fef43b60e8.webp'

export default function MediaFeature() {
  return (
    <section
      aria-labelledby='media-feature-title'
      className='mt-14 border-t border-slate-200 pt-10 sm:mt-20 sm:pt-14'
    >
      <div className='grid items-center gap-8 md:grid-cols-2 md:gap-12'>
        <figure className='overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm'>
          <img
            src={POSTER_URL}
            alt='Emmanuel Mugisha featured in an IT Russia interview'
            loading='lazy'
            decoding='async'
            className='aspect-[4/3] w-full object-cover'
          />
          <figcaption className='px-4 py-3 text-sm text-slate-600'>
            Photo: РИА Новости / RIA Novosti
          </figcaption>
        </figure>

        <div>
          <p className='mb-3 text-sm font-semibold uppercase tracking-wider text-sky-600'>
            In the media
          </p>
          <h3 id='media-feature-title' className='text-2xl font-bold leading-tight text-slate-900 sm:text-3xl'>
            “Russia has made significant progress in AI”
          </h3>
          <p className='mt-4 leading-relaxed text-slate-600'>
            Watch Emmanuel Mugisha’s interview in the original IT Russia feature.
          </p>
          <a
            href={ARTICLE_URL}
            target='_blank'
            rel='noreferrer noopener'
            className='mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-sky-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700'
          >
            Watch the interview on IT Russia <span aria-hidden='true' className='ml-2'>↗</span>
          </a>
          <p className='mt-3 text-sm text-slate-500'>
            Original article: <a href={ARTICLE_URL} target='_blank' rel='noreferrer noopener' className='underline underline-offset-2 hover:text-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700'>IT Russia</a>
          </p>
        </div>
      </div>
    </section>
  )
}

import { SEO } from "../components/SEO";
import { useLanguage } from "../context/LanguageContext";

export function AboutPage() {
  const { t, lang } = useLanguage();

  return (
    <>
      <SEO title={t.seo.aboutTitle} description={t.seo.aboutDesc} />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Story */}
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
                {t.about.eyebrow}
              </p>
              <h1 className="font-serif text-4xl font-bold text-espresso-950 sm:text-5xl dark:text-ivory-50">
                {t.about.title}
              </h1>
              <p className="text-base leading-relaxed text-espresso-700 dark:text-ivory-300">
                {t.about.storyP1}
              </p>
              <p className="text-base leading-relaxed text-espresso-700 dark:text-ivory-300">
                {t.about.storyP2}
              </p>
            </div>
            <div className="lg:col-span-6">
              <img
                src="/images/about-interior.jpg"
                alt={
                  lang === "tr"
                    ? "Ivorya Cafe güneş alan ferah iç mekânı"
                    : "Ivorya Cafe sunlit minimalist interior"
                }
                width={1280}
                height={720}
                className="aspect-[16/10] w-full rounded-3xl border border-ivory-200 object-cover shadow-lg dark:border-espresso-800"
              />
            </div>
          </div>

          {/* Team */}
          <div className="mt-20">
            <h2 className="font-serif text-3xl font-bold text-espresso-900 sm:text-4xl dark:text-ivory-50">
              {t.about.teamTitle}
            </h2>
            <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <img
                  src="/images/barista-team.jpg"
                  alt={
                    lang === "tr"
                      ? "Ivorya Cafe baristaları pour-over kahve hazırlarken"
                      : "Ivorya Cafe baristas crafting pour-over coffee"
                  }
                  loading="lazy"
                  width={800}
                  height={600}
                  className="aspect-[4/3] w-full rounded-3xl border border-ivory-200 object-cover shadow-md dark:border-espresso-800"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
                <div className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-xs dark:border-espresso-800 dark:bg-espresso-900">
                  <p className="text-xs font-semibold uppercase tracking-wider text-caramel-600 dark:text-caramel-500">
                    {t.about.teamRole1}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-bold text-espresso-900 dark:text-ivory-50">
                    {t.about.teamName1}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-espresso-700 dark:text-ivory-300">
                    {t.about.teamBio1}
                  </p>
                </div>

                <div className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-xs dark:border-espresso-800 dark:bg-espresso-900">
                  <p className="text-xs font-semibold uppercase tracking-wider text-caramel-600 dark:text-caramel-500">
                    {t.about.teamRole2}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-bold text-espresso-900 dark:text-ivory-50">
                    {t.about.teamName2}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-espresso-700 dark:text-ivory-300">
                    {t.about.teamBio2}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Space Gallery */}
          <div className="mt-20">
            <h2 className="font-serif text-3xl font-bold text-espresso-900 sm:text-4xl dark:text-ivory-50">
              {t.about.spaceTitle}
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              <img
                src="/images/hero-cafe.jpg"
                alt="Ivorya Cafe masa düzeni"
                loading="lazy"
                width={800}
                height={533}
                className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xs"
              />
              <img
                src="/images/coffee-latte.jpg"
                alt="Ivorya Cafe seramik fincanda flat white"
                loading="lazy"
                width={800}
                height={600}
                className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xs"
              />
              <img
                src="/images/breakfast-granola.jpg"
                alt="Ivorya Cafe incirli granola kasesi"
                loading="lazy"
                width={800}
                height={600}
                className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xs"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

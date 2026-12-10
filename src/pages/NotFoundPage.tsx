import { Link } from "react-router-dom";
import { Coffee } from "lucide-react";
import { SEO } from "../components/SEO";
import { useLanguage } from "../context/LanguageContext";

export function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <>
      <SEO title={t.seo.notFoundTitle} description={t.notFound.desc} />
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-xl px-4 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-ivory-200 text-caramel-600 dark:bg-espresso-800">
            <Coffee className="h-8 w-8" aria-hidden="true" />
          </span>
          <p className="mt-6 font-mono text-sm font-bold tracking-widest text-caramel-600 dark:text-caramel-500">
            {t.notFound.code}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-bold text-espresso-950 sm:text-5xl dark:text-ivory-50">
            {t.notFound.title}
          </h1>
          <p className="mt-4 text-base text-espresso-700 dark:text-ivory-300">
            {t.notFound.desc}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="rounded-full bg-espresso-900 px-6 py-3 text-sm font-semibold text-ivory-50 dark:bg-caramel-600"
            >
              {t.notFound.homeBtn}
            </Link>
            <Link
              to="/menu"
              className="rounded-full border border-ivory-300 px-6 py-3 text-sm font-semibold text-espresso-900 dark:border-espresso-700 dark:text-ivory-100"
            >
              {t.notFound.menuBtn}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

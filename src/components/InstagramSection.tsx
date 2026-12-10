import { ExternalLink, Instagram } from "lucide-react";
import { CAFE_INFO } from "../../shared/constants";
import { useLanguage } from "../context/LanguageContext";

const GALLERY_POSTS = [
  {
    src: "/images/coffee-latte.jpg",
    altTr: "Sabah latte art ve espresso servisi",
    altEn: "Morning latte art and espresso pour",
    caption: "Morning rituals · Flat White",
  },
  {
    src: "/images/breakfast-avocado.jpg",
    altTr: "Ekşi maya avokado tartine kahvaltı",
    altEn: "Sourdough avocado tartine brunch",
    caption: "Weekend brunch plate",
  },
  {
    src: "/images/dessert-cheesecake.jpg",
    altTr: "San Sebastian cheesecake çikolata soslu",
    altEn: "Basque burnt cheesecake with dark chocolate",
    caption: "Fresh from the oven",
  },
  {
    src: "/images/coffee-iced.jpg",
    altTr: "Buzlu karamel yulaf latte",
    altEn: "Iced caramel oat latte",
    caption: "Golden hour iced latte",
  },
  {
    src: "/images/dessert-tiramisu.jpg",
    altTr: "Antep fıstıklı mascarpone tiramisu",
    altEn: "Pistachio mascarpone tiramisu",
    caption: "Pistachio & Espresso",
  },
  {
    src: "/images/about-interior.jpg",
    altTr: "Ivorya Cafe iç mekân ve oturma alanı",
    altEn: "Ivorya Cafe sunlit seating space",
    caption: "Our calm corner in Kadikoy",
  },
];

export function InstagramSection() {
  const { t, lang } = useLanguage();

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
              {t.instagram.eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-espresso-900 sm:text-4xl dark:text-ivory-50">
              {t.instagram.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-espresso-700 dark:text-ivory-300">
              {t.instagram.subtitle}
            </p>
          </div>
          <a
            href={CAFE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-espresso-900 px-5 py-2.5 text-sm font-semibold text-espresso-900 transition hover:bg-espresso-900 hover:text-ivory-50 dark:border-ivory-200 dark:text-ivory-100 dark:hover:bg-ivory-100 dark:hover:text-espresso-950"
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
            {t.instagram.cta}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {GALLERY_POSTS.map((post) => (
            <a
              key={post.src}
              href={CAFE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden rounded-2xl bg-ivory-100 dark:bg-espresso-800"
            >
              <img
                src={post.src}
                alt={lang === "tr" ? post.altTr : post.altEn}
                loading="lazy"
                width={400}
                height={400}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-espresso-950/75 via-transparent to-transparent p-3 opacity-0 transition duration-300 group-hover:opacity-100">
                <span className="flex items-center gap-1.5 text-xs font-medium text-ivory-50">
                  <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                  {post.caption}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useEffect } from "react";

interface SEOProps {
  title: string;
  description: string;
  image?: string;
}

export function SEO({ title, description, image = "/images/hero-cafe.jpg" }: SEOProps) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, attr: string, value: string) => {
      const el = document.querySelector(selector);
      if (el) {
        el.setAttribute(attr, value);
      }
    };

    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:image"]', "content", image);
  }, [title, description, image]);

  return null;
}

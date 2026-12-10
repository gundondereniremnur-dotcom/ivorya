import { MessageCircle } from "lucide-react";
import { CAFE_INFO } from "../../shared/constants";
import { useLanguage } from "../context/LanguageContext";

export function WhatsAppButton() {
  const { lang, t } = useLanguage();
  const message =
    lang === "tr"
      ? "Merhaba Ivorya Cafe! Sipariş vermek veya bilgi almak istiyorum."
      : "Hello Ivorya Cafe! I would like to place an order or ask a question.";
  const href = `https://wa.me/${CAFE_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.footer.whatsappOrder}
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-[#1ebe5d]"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}

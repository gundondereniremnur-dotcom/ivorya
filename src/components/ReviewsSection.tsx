import { useEffect, useState, type FormEvent } from "react";
import { MessageSquareDashed, Send, Star } from "lucide-react";
import type { Review } from "../../shared/types";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";

export function ReviewsSection() {
  const { t, lang } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadReviews = async () => {
    try {
      const data = await api.getReviews();
      setReviews(data.reviews);
      setAverageRating(data.averageRating);
    } catch {
      // keep silent or empty fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadReviews();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = authorName.trim();
    const trimmedComment = comment.trim();

    if (trimmedName.length < 2) {
      setErrorMsg(t.reviews.validation.nameShort);
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setErrorMsg(t.reviews.validation.invalidRating);
      return;
    }
    if (trimmedComment.length < 5) {
      setErrorMsg(t.reviews.validation.commentEmpty);
      return;
    }
    if (trimmedComment.length > 500) {
      setErrorMsg(t.reviews.validation.commentLong);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createReview({
        author_name: trimmedName,
        rating,
        comment: trimmedComment,
      });
      setReviews((prev) => [res.review, ...prev]);
      const updatedList = [res.review, ...reviews];
      const avg =
        updatedList.reduce((acc, item) => acc + item.rating, 0) / updatedList.length;
      setAverageRating(Number(avg.toFixed(1)));
      setAuthorName("");
      setRating(5);
      setComment("");
      setSuccessMsg(t.reviews.success);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso.replace(" ", "T"));
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(lang === "tr" ? "tr-TR" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <section
      id="reviews"
      className="border-t border-ivory-200 bg-ivory-100/70 py-16 sm:py-20 dark:border-espresso-800 dark:bg-espresso-900/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
              {t.reviews.eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-espresso-900 sm:text-4xl dark:text-ivory-50">
              {t.reviews.title}
            </h2>
          </div>

          {reviews.length > 0 && (
            <div className="inline-flex items-center gap-3 rounded-2xl border border-ivory-200 bg-white px-5 py-3 shadow-xs dark:border-espresso-800 dark:bg-espresso-900">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="h-5 w-5 fill-amber-500" aria-hidden="true" />
                <span className="text-xl font-bold text-espresso-900 dark:text-ivory-50">
                  {averageRating}
                </span>
              </div>
              <div className="h-6 w-px bg-ivory-200 dark:bg-espresso-700" />
              <span className="text-sm text-espresso-700 dark:text-ivory-300">
                {reviews.length} {t.reviews.totalSuffix}
              </span>
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Review List */}
          <div className="space-y-4 lg:col-span-7">
            {loading ? (
              <div className="rounded-2xl border border-ivory-200 bg-white p-8 text-center text-sm text-espresso-700 dark:border-espresso-800 dark:bg-espresso-900 dark:text-ivory-300">
                {t.common.loading}
              </div>
            ) : reviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ivory-300 bg-white/80 px-6 py-12 text-center dark:border-espresso-700 dark:bg-espresso-900/60">
                <MessageSquareDashed
                  className="h-10 w-10 text-caramel-600/80"
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-serif text-xl font-bold text-espresso-900 dark:text-ivory-50">
                  {t.reviews.emptyTitle}
                </h3>
                <p className="mt-1 max-w-sm text-sm text-espresso-700 dark:text-ivory-300">
                  {t.reviews.emptyDesc}
                </p>
              </div>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-xs dark:border-espresso-800 dark:bg-espresso-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ivory-200 font-serif text-base font-bold text-espresso-900 dark:bg-espresso-800 dark:text-ivory-100">
                        {rev.author_name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-espresso-900 dark:text-ivory-50">
                          {rev.author_name}
                        </h3>
                        <p className="text-xs text-espresso-700/80 dark:text-ivory-300/75">
                          {formatDate(rev.created_at)}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${rev.rating} / 5`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= rev.rating
                              ? "fill-amber-500 text-amber-500"
                              : "text-ivory-300 dark:text-espresso-700"
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-espresso-800 dark:text-ivory-200">
                    {rev.comment}
                  </p>
                </article>
              ))
            )}
          </div>

          {/* Add Review Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-xs dark:border-espresso-800 dark:bg-espresso-900"
            >
              <h3 className="font-serif text-2xl font-bold text-espresso-900 dark:text-ivory-50">
                {t.reviews.formTitle}
              </h3>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="review-author"
                    className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                  >
                    {t.reviews.nameLabel}
                  </label>
                  <input
                    id="review-author"
                    type="text"
                    maxLength={60}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder={t.reviews.namePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-700/50 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                  />
                </div>

                <div>
                  <span className="block text-sm font-medium text-espresso-800 dark:text-ivory-200">
                    {t.reviews.ratingLabel}
                  </span>
                  <div className="mt-2 flex items-center gap-2" role="radiogroup" aria-label={t.reviews.ratingLabel}>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} star`}
                        onClick={() => setRating(value)}
                        className="rounded-lg p-1 transition hover:scale-110"
                      >
                        <Star
                          className={`h-7 w-7 ${
                            value <= rating
                              ? "fill-amber-500 text-amber-500"
                              : "text-ivory-300 dark:text-espresso-700"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="review-comment"
                      className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                    >
                      {t.reviews.commentLabel}
                    </label>
                    <span
                      className={`text-xs ${
                        comment.length > 500
                          ? "font-semibold text-red-600"
                          : "text-espresso-700/70 dark:text-ivory-300/70"
                      }`}
                    >
                      {comment.length}/500 {t.reviews.charLimit}
                    </span>
                  </div>
                  <textarea
                    id="review-comment"
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={t.reviews.commentPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 placeholder:text-espresso-700/50 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
                    {errorMsg}
                  </p>
                )}

                {successMsg && (
                  <p role="status" className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {successMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-espresso-900 px-5 py-3 text-sm font-semibold text-ivory-50 transition hover:bg-espresso-800 disabled:opacity-60 dark:bg-caramel-600 dark:hover:bg-caramel-500"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting ? t.reviews.submitting : t.reviews.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

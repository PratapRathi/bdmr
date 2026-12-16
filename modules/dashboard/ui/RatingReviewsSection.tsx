import { ArrowUpRight, Quote, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { storeRatingAndReviews } from "@/lib/site-data";

function RatingStars({ rating }: { rating: number }) {
  return (
    <div aria-label={`${rating.toFixed(1)} out of 5 stars`} className="flex gap-1" role="img">
      {Array.from({ length: 5 }, (_, index) => {
        const fillPercentage = Math.min(100, Math.max(0, (rating - index) * 100));

        return (
          <span className="relative inline-block size-4 shrink-0" key={index}>
            <Star aria-hidden="true" className="absolute inset-0 size-4 text-white/25" strokeWidth={2} />
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${fillPercentage}%` }}
            >
              <Star className="size-4 fill-amber-300 text-amber-300" strokeWidth={2} />
            </span>
          </span>
        );
      })}
    </div>
  );
}

export function RatingReviewsSection() {
  return (
    <section
      aria-labelledby="customer-reviews-title"
      className="border-t border-slate-200 bg-slate-50 px-4 py-8 sm:px-8 sm:py-11"
      id="reviews"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[9px] font-bold tracking-[0.22em] text-red-600 sm:text-[10px]">RATINGS &amp; REVIEWS</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl" id="customer-reviews-title">
              What players say
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">Real feedback from BDMR customers.</p>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.8fr]">
          <div className="relative overflow-hidden rounded-3xl bg-[#0b1a27] p-5 text-white shadow-sm sm:p-6">
            <div aria-hidden="true" className="absolute -right-8 -top-10 size-36 rounded-full bg-red-500/15 blur-3xl" />
            <div className="relative">
              <p className="text-[10px] font-bold tracking-[0.2em] text-white/65">OVERALL RATING</p>
              <div className="mt-3 flex items-end gap-2">
                <span className="text-5xl font-black leading-none tracking-tight">{storeRatingAndReviews.rating.toFixed(1)}</span>
                <span className="pb-1 text-sm font-semibold text-white/55">/ 5</span>
              </div>
              <div className="mt-3">
                <RatingStars rating={storeRatingAndReviews.rating} />
              </div>
              <p className="mt-2 text-sm text-white/70">From {storeRatingAndReviews.reviewCount} customer reviews</p>

              <div aria-hidden="true" className="my-5 border-t border-white/15" />

              <div aria-label="Rating breakdown" className="space-y-2" role="group">
                {storeRatingAndReviews.ratingBreakdown.map(({ stars, percentage }) => (
                  <div className="grid grid-cols-[2.5rem_1fr_2.25rem] items-center gap-2" key={stars}>
                    <span className="text-xs text-white/75">{stars} star</span>
                    <div
                      aria-label={`${stars} star reviews`}
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={percentage}
                      className="h-1.5 overflow-hidden rounded-full bg-white/15"
                      role="progressbar"
                    >
                      <span className="block h-full rounded-full bg-amber-300" style={{ width: `${percentage}%` }} />
                    </div>
                    <span className="text-right text-xs tabular-nums text-white/75">{percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {storeRatingAndReviews.reviews.map((review) => (
              <Card className="h-full rounded-3xl border-0 bg-white p-5 shadow-sm ring-slate-200/80 sm:p-6" key={review.reviewer}>
                <CardContent className="flex h-full flex-col p-0">
                  <span className="grid size-9 place-items-center rounded-full bg-red-50 text-red-600">
                    <Quote aria-hidden="true" size={17} />
                  </span>
                  <blockquote className="mt-4 flex-1 text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
                    “{review.quote}”
                  </blockquote>
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-sm font-bold text-slate-950">{review.reviewer}</p>
                    <p className="mt-1 text-xs text-slate-500">{review.product}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { Icon } from "@iconify/react";
import { Avatar, Skeleton } from "@/app/app/components/ui";

interface ShowcaseHeroProps {
  brandName: string;
  /** Products in the whole showcase, not in the current filter. */
  productCount: number | null;
  loading: boolean;
}

/**
 * The store header: a cover band with the brand's mark overlapping its lower
 * edge, then the name in display type.
 *
 * Brands have no cover photo or logo field yet, so the band is a soft brand
 * wash and the mark is the Avatar's initials. When a logo field lands, pass
 * it to `Avatar src` — the layout already has the slot.
 */
export function ShowcaseHero({
  brandName,
  productCount,
  loading,
}: ShowcaseHeroProps) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <div
        aria-hidden
        className="relative h-28 overflow-hidden rounded-card bg-brand-subtle sm:h-40"
      >
        <div className="absolute -left-10 -top-16 size-72 rounded-full bg-brand/30 blur-3xl" />
        <div className="absolute -bottom-20 right-10 size-72 rounded-full bg-info/25 blur-3xl" />
        {/* Dot grid. A gradient stop can't take a utility, so this reads the
            --s-* role directly — still theme-aware, unlike a --c-* primitive. */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--s-brand-line)_1px,transparent_0)] [background-size:22px_22px] opacity-60" />
      </div>

      {/* `relative` so the avatar paints above the (positioned) cover band
          it overlaps; a static element always paints underneath one. */}
      <div className="relative -mt-10 px-1 sm:-mt-12 sm:px-6">
        {loading ? (
          <Skeleton circle className="size-20 ring-4 ring-surface-page" />
        ) : (
          // Initials on the brand fill rather than the Avatar's grey default:
          // at this size a grey disc reads as "no picture", where a filled
          // mark reads as the store's identity.
          <Avatar
            name={brandName}
            size="xl"
            className="border-transparent bg-brand text-2xl text-content-on-brand ring-4 ring-surface-page"
          />
        )}

        <div className="mt-3">
          {loading ? (
            <>
              <Skeleton className="h-9 w-56" />
              <Skeleton className="mt-3 h-4 w-72 max-w-full" />
            </>
          ) : (
            <>
              <h1 className="text-heading font-bold text-content">
                {brandName}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-content-muted">
                {productCount !== null && (
                  <>
                    <span className="font-medium text-content">
                      {productCount} {productCount === 1 ? "product" : "products"}
                    </span>
                    {/* The separator only makes sense on one line; on a
                        phone the tagline wraps onto its own row instead. */}
                    <span aria-hidden className="hidden sm:inline">·</span>
                  </>
                )}
                <span className="inline-flex basis-full items-center gap-1.5 sm:basis-auto">
                  <Icon icon="solar:box-linear" width={16} className="text-brand-text" />
                  Tap any product to see it in your space
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

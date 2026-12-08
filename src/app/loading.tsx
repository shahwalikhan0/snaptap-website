import { Spinner } from "./app/components/ui";

/**
 * The fallback while a route's code loads.
 *
 * It was a full-screen takeover (`fixed inset-0`, z-index 9999) with a
 * bouncing gradient cube, a progress bar that didn't measure anything and
 * "SNAPTAP" pulsing in spaced capitals: a splash screen on every slow
 * navigation, painted over the page's own header. Now it is a spinner in the
 * page's space, so the navbar stays put and the wait reads as a wait.
 */
export default function RootLoading() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center bg-surface-card">
      <Spinner size="lg" label="Loading" />
    </div>
  );
}

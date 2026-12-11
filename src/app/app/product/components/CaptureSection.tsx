import { useTranslations } from "next-intl";
import { ScanVisual } from "../../components/visuals/SliderScenes";
import { FeatureSplit } from "./FeatureSplit";

/**
 * Capture happens in one place: the Go SnapTap iPhone app, using Apple's
 * Object Capture (LiDAR + A14 or later). There is no "upload a model" path,
 * so the page doesn't suggest one.
 */
export function CaptureSection() {
  const t = useTranslations("product.capture");
  return (
    <FeatureSplit
      id="capture"
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      points={[
        {
          icon: "solar:routing-2-linear",
          title: t("points.guided.title"),
          text: t("points.guided.text"),
        },
        {
          icon: "solar:ruler-angular-linear",
          title: t("points.scale.title"),
          text: t("points.scale.text"),
        },
        {
          icon: "solar:cloud-upload-linear",
          title: t("points.review.title"),
          text: t("points.review.text"),
        },
      ]}
      visual={
        <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-surface-line">
          <ScanVisual
            title={t("visualAlt")}
            className="absolute inset-0 h-full w-full"
          />
        </div>
      }
    />
  );
}

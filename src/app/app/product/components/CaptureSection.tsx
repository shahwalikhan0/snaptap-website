import { ScanVisual } from "../../components/visuals/SliderScenes";
import { FeatureSplit } from "./FeatureSplit";

/**
 * Capture happens in one place: the Go SnapTap iPhone app, using Apple's
 * Object Capture (LiDAR + A14 or later). There is no "upload a model" path,
 * so the page doesn't suggest one.
 */
export function CaptureSection() {
  return (
    <FeatureSplit
      id="capture"
      eyebrow="Capture"
      title="Scan it with your iPhone."
      intro="No studio, no 3D artist. Walk around the product with the Go SnapTap app and it builds the model for you."
      points={[
        {
          icon: "solar:routing-2-linear",
          title: "Guided capture",
          text: "The app tells you where to move and when it has seen enough, so the first scan is a usable one.",
        },
        {
          icon: "solar:ruler-angular-linear",
          title: "True to scale",
          text: "The iPhone's LiDAR scanner measures depth as you go, so the model is the product's real size, not a guess.",
        },
        {
          icon: "solar:cloud-upload-linear",
          title: "Review, then upload",
          text: "Check the model on your phone before it goes up. SnapTap then prepares it for iPhone, Android and the web.",
        },
      ]}
      visual={
        <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-surface-line">
          <ScanVisual
            title="A phone scanning a chair, with the 3D model forming on screen"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      }
    />
  );
}

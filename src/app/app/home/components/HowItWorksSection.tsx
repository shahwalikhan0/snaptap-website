"use client";

import { Icon } from "@iconify/react";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="py-16 sm:py-24 px-4 sm:px-6 md:px-12 lg:px-24 bg-surface-inset"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            How SnapTap Works
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            A simple, streamlined process to bring your products into the
            augmented world.
          </p>
        </div>

        <div className="relative">
          {/* Connector Line for Desktop */}
          <div className="hidden md:block absolute top-12 left-0 right-0 h-0.5 bg-snaptap-blue-dark/20 w-4/5 mx-auto -z-0"></div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            {[
              {
                icon: "mdi:cube-scan",
                step: "Step 1",
                title: "Scan Products",
                desc: "Businesses capture products using phone depth sensors or photogrammetry.",
              },
              {
                icon: "mdi:cube-send",
                step: "Step 2",
                title: "Generate 3D Model",
                desc: "SnapTap automatically builds optimized, realistic, true to size AR models.",
              },
              {
                icon: "mdi:rocket-launch-outline",
                step: "Step 3",
                title: "Publish Anywhere",
                desc: "Deploy to marketplace, websites, QR menus, or in-store displays.",
              },
              {
                icon: "mdi:augmented-reality",
                step: "Step 4",
                title: "Customers Experience",
                desc: "Customers place products in their real environment before buying.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="relative z-10 flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-brand bg-white border-4 border-snaptap-blue-dark/10 shadow-card flex items-center justify-center mb-4 sm:mb-6 text-snaptap-blue-dark group transition-all hover:border-snaptap-blue-dark hover:scale-110">
                  <Icon icon={item.icon} width={28} className="sm:hidden" />
                  <Icon
                    icon={item.icon}
                    width={40}
                    className="hidden sm:block"
                  />
                </div>
                <span className="text-sm font-bold text-snaptap-blue-dark tracking-wider uppercase mb-2">
                  {item.step}
                </span>
                <h3 className="text-base sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Try it yourself card - Now inside the max-w-6xl container */}
        <div className="mt-20 w-full bg-gradient-to-r from-slate-50 to-slate-200 rounded-brand border border-surface-line shadow-card p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1 md:pr-8 text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center justify-center md:justify-start gap-3 mb-4">
              <Icon
                icon="mdi:line-scan"
                className="text-snaptap-blue-dark w-8 h-8 md:w-10 md:h-10"
              />
              Try it yourself!
            </h3>
            <p className="text-lg text-slate-600">
              Curious how our AR technology looks in action? Just open your
              phone's camera, scan the QR code, and experience a fully interactive
              3D model right in your own space—no app required!
            </p>
          </div>
          <div className="flex-shrink-0 bg-white p-4 rounded-brand shadow-card border border-surface-line transform hover:scale-105 transition-transform duration-300">
            <img
              src="/assets/qr-code.png"
              alt="Scan to try AR"
              className="w-48 h-48 sm:w-56 sm:h-56 object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

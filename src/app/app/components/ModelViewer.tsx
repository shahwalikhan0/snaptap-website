"use client";
// Decoder locations first: model-viewer reads them when an element is created.
import "@/app/utils/modelViewerSetup";
import "@google/model-viewer";
import React from "react";

const ModelViewer = () => {
  return (
    <div className="relative w-full h-full">
      {/* @ts-expect-error google model viewer not supported*/}
      <model-viewer
        src="/assets/models/shoe-model.glb"
        alt="A 3D model"
        auto-rotate
        camera-controls
        ar
        environment-image="neutral"
        shadow-intensity="1"
        shadow-softness="1"
        className="relative z-10 w-full h-full"
        style={{
          backgroundColor: "transparent",
          borderRadius: "1rem",
          boxShadow: "none",
        }}
      />
    </div>
  );
};

export default ModelViewer;

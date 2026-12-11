/**
 * Point <model-viewer> at decoders we serve ourselves (public/vendor/, copied
 * from the installed `three` by `npm run vendor:assets`) instead of Google's
 * CDN. Our GLBs are Draco-compressed, so without this every model load
 * fetched the decoder from www.gstatic.com.
 *
 * model-viewer reads this global when each element is constructed, so this
 * module must be imported before the first <model-viewer> is created —
 * import it ahead of "@google/model-viewer".
 */
type ModelViewerGlobalConfig = {
  dracoDecoderLocation?: string;
  ktx2TranscoderLocation?: string;
};

if (typeof window !== "undefined") {
  const w = window as unknown as { ModelViewerElement?: ModelViewerGlobalConfig };
  w.ModelViewerElement = {
    ...w.ModelViewerElement,
    dracoDecoderLocation: "/vendor/draco/",
    ktx2TranscoderLocation: "/vendor/basis/",
  };
}

export {};

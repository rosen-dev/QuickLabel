function byId(id) {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required DOM element: #${id}`);
  }
  return el;
}

export function getEditorElements() {
  return {
    stage: byId("stage"),
    labelRotator: byId("labelRotator"),
    labelCard: byId("labelCard"),
    preview: {
      title1: byId("previewTitle1"),
      title2: byId("previewTitle2"),
      title3: byId("previewTitle3"),
      price: {
        int: byId("previewInt"),
        dot: byId("previewDot"),
        tail: byId("previewTail"),
        dec: byId("previewDec"),
        unit: byId("previewUnit")
      },
      wholesaleBadge: byId("wholesaleBadge"),
      wholesale: {
        int: byId("previewWholesaleInt"),
        dot: byId("previewWholesaleDot"),
        tail: byId("previewWholesaleTail"),
        dec: byId("previewWholesaleDec"),
        unit: byId("previewWholesaleUnit")
      },
      image: byId("previewImage")
    },
    inputs: {
      title1: byId("inputTitle1"),
      title2: byId("inputTitle2"),
      title3: byId("inputTitle3"),
      price: byId("inputPrice"),
      unit: byId("inputUnit"),
      toggleWholesale: byId("toggleWholesale"),
      wholesaleFields: byId("wholesaleFields"),
      wholesalePrice: byId("inputWholesalePrice"),
      wholesaleUnit: byId("inputWholesaleUnit"),
      width: byId("inputWidth"),
      height: byId("inputHeight"),
      lockRatio: byId("lockRatio")
    },
    buttons: {
      templates: Array.from(document.querySelectorAll(".template-btn")),
      presets: Array.from(document.querySelectorAll(".preset-btn")),
      rotatePreview: byId("rotatePreviewBtn"),
      exportPdf: byId("exportPdfBtn"),
      exportPng: byId("exportPngBtn")
    }
  };
}

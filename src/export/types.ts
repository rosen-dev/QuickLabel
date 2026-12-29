export type ExportFormat = "pdf" | "png";

export interface ExportLabelItem {
  id: string;
  widthMm: number;
  heightMm: number;
  cornerRadiusMm?: number;
  copies?: number;
  render: (dpi: number) => Promise<HTMLCanvasElement>;
}

export interface ExportOptions {
  format?: ExportFormat;
  dpi?: number;
  filename?: string;
}

export interface ExportResult {
  blob: Blob;
  filename: string;
  mimeType: string;
}

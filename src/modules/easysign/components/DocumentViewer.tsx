import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Pen,
  X,
  Download,
  Loader2,
} from "lucide-react";
import { SignaturePad } from "./SignaturePad";
import * as pdfjsLib from "pdfjs-dist";
import { DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

const PDFJS_VERSION = "4.10.38";
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.mjs`;

interface PlacedSignature {
  pageIndex: number;
  x: number; // percentage from left
  y: number; // percentage from top
  dataUrl: string;
}

interface DocumentViewerProps {
  open: boolean;
  onClose: () => void;
  fileUrl: string | null;
  fileName: string;
  onSign: (signatureData: string) => Promise<boolean>;
  alreadySigned: boolean;
  onDownload: () => void;
}

export function DocumentViewer({
  open,
  onClose,
  fileUrl,
  fileName,
  onSign,
  alreadySigned,
  onDownload,
}: DocumentViewerProps) {
  const [pages, setPages] = useState<HTMLCanvasElement[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sigMode, setSigMode] = useState(false);
  const [showSigPad, setShowSigPad] = useState(false);
  const [pendingSigPos, setPendingSigPos] = useState<{ pageIndex: number; x: number; y: number } | null>(null);
  const [placedSignatures, setPlacedSignatures] = useState<PlacedSignature[]>([]);
  const [signing, setSigning] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);

  const fileExt = fileName.split(".").pop()?.toLowerCase() || "";
  const isWordDoc = ["doc", "docx"].includes(fileExt);
  const isPdf = fileExt === "pdf";

  // Load PDF
  useEffect(() => {
    if (!open || !fileUrl || !isPdf) {
      if (open && !isPdf) setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    setPages([]);
    setCurrentPage(0);
    setPlacedSignatures([]);

    const loadPdf = async () => {
      try {
        const pdf = await pdfjsLib.getDocument(fileUrl).promise;
        setTotalPages(pdf.numPages);

        const rendered: HTMLCanvasElement[] = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 2 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext("2d")!;
          await page.render({ canvasContext: ctx, viewport }).promise;
          rendered.push(canvas);
        }
        setPages(rendered);
      } catch (err: any) {
        console.error("PDF load error:", err);
        setError("Could not load this PDF document.");
      } finally {
        setLoading(false);
      }
    };

    loadPdf();
  }, [open, fileUrl, isPdf]);

  // Render current page to display canvas
  useEffect(() => {
    if (!pages[currentPage] || !displayCanvasRef.current) return;
    const src = pages[currentPage];
    const dest = displayCanvasRef.current;
    dest.width = src.width;
    dest.height = src.height;
    const ctx = dest.getContext("2d")!;
    ctx.drawImage(src, 0, 0);
  }, [pages, currentPage]);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!sigMode || !displayCanvasRef.current) return;
      const rect = displayCanvasRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setPendingSigPos({ pageIndex: currentPage, x, y });
      setShowSigPad(true);
    },
    [sigMode, currentPage]
  );

  const handleSigSave = async (dataUrl: string) => {
    if (!pendingSigPos) return;
    const newSig: PlacedSignature = { ...pendingSigPos, dataUrl };
    setPlacedSignatures((prev) => [...prev, newSig]);
    setShowSigPad(false);
    setPendingSigPos(null);
    setSigMode(false);

    // Save to backend
    setSigning(true);
    await onSign(dataUrl);
    setSigning(false);
  };

  const nextPage = () => setCurrentPage((p) => Math.min(p + 1, totalPages - 1));
  const prevPage = () => setCurrentPage((p) => Math.max(p - 1, 0));
  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-[95vw] w-full max-h-[95vh] h-full p-0 gap-0 flex flex-col" aria-describedby={undefined}>
        <VisuallyHidden>
          <DialogTitle>{fileName}</DialogTitle>
        </VisuallyHidden>
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b bg-card shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="font-semibold text-foreground truncate text-sm">{fileName}</h3>
            {isPdf && totalPages > 0 && (
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                Page {currentPage + 1} of {totalPages}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {isPdf && (
              <>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={zoomOut}>
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-xs text-muted-foreground w-12 text-center">{Math.round(zoom * 100)}%</span>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={zoomIn}>
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <div className="w-px h-5 bg-border mx-1" />
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={prevPage} disabled={currentPage === 0}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={nextPage} disabled={currentPage >= totalPages - 1}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <div className="w-px h-5 bg-border mx-1" />
              </>
            )}
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={onDownload}>
              <Download className="h-3.5 w-3.5 mr-1" /> Download
            </Button>
            {!alreadySigned && (
              <Button
                size="sm"
                className={`h-8 text-xs ${sigMode ? "bg-amber-500 hover:bg-amber-600 text-white" : ""}`}
                onClick={() => {
                  if (isPdf) {
                    setSigMode(!sigMode);
                  } else {
                    // For non-PDF docs, open signature pad directly
                    setPendingSigPos({ pageIndex: 0, x: 50, y: 90 });
                    setShowSigPad(true);
                  }
                }}
                disabled={signing}
              >
                <Pen className="h-3.5 w-3.5 mr-1" />
                {sigMode ? "Click on document..." : "Sign"}
              </Button>
            )}
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Document area */}
        <div ref={containerRef} className="flex-1 overflow-auto bg-muted/30 flex items-start justify-center p-4">
          {loading && (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          {error && (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" size="sm" onClick={onDownload}>
                <Download className="h-4 w-4 mr-1" /> Download Instead
              </Button>
            </div>
          )}

          {/* Word document viewer using Google Docs Viewer */}
          {!loading && isWordDoc && fileUrl && (
            <iframe
              src={`https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true`}
              className="w-full h-full rounded bg-white border-0"
              title={fileName}
            />
          )}

          {/* PDF viewer */}
          {!loading && !error && isPdf && pages.length > 0 && (
            <div className="relative inline-block shadow-lg" style={{ cursor: sigMode ? "crosshair" : "default" }}>
              <canvas
                ref={displayCanvasRef}
                onClick={handleCanvasClick}
                style={{
                  width: `${(pages[currentPage]?.width || 800) / 2 * zoom}px`,
                  height: `${(pages[currentPage]?.height || 1100) / 2 * zoom}px`,
                }}
                className="bg-white rounded"
              />
              {placedSignatures
                .filter((s) => s.pageIndex === currentPage)
                .map((sig, i) => (
                  <img
                    key={i}
                    src={sig.dataUrl}
                    alt="Signature"
                    className="absolute pointer-events-none"
                    style={{
                      left: `${sig.x}%`,
                      top: `${sig.y}%`,
                      transform: "translate(-50%, -50%)",
                      width: "150px",
                      height: "auto",
                      opacity: 0.9,
                    }}
                  />
                ))}
              {sigMode && (
                <div className="absolute inset-0 border-2 border-dashed border-amber-400 rounded pointer-events-none animate-pulse" />
              )}
            </div>
          )}
        </div>

        {signing && (
          <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-50">
            <div className="flex items-center gap-2 bg-card px-4 py-3 rounded-lg shadow-lg">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="text-sm font-medium">Saving signature...</span>
            </div>
          </div>
        )}

        {/* Signature Pad Dialog */}
        <Dialog open={showSigPad} onOpenChange={setShowSigPad}>
          <DialogContent className="sm:max-w-lg" aria-describedby={undefined}>
            <VisuallyHidden>
              <DialogTitle>Draw your signature</DialogTitle>
            </VisuallyHidden>
            <SignaturePad onSave={handleSigSave} onCancel={() => { setShowSigPad(false); setPendingSigPos(null); }} />
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

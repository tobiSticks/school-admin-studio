import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Pen, X, Download, Loader2, Check, Trash2,
} from "lucide-react";
import { SignaturePad } from "./SignaturePad";
import * as pdfjsLib from "pdfjs-dist";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import type { PlacedSignature, SavedSignature } from "../types";

const PDFJS_VERSION = "4.10.38";
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.mjs`;

interface DocumentViewerProps {
  open: boolean;
  onClose: () => void;
  fileUrl: string | null;
  fileName: string;
  onSign: (signatures: PlacedSignature[]) => Promise<boolean>;
  alreadySigned: boolean;
  onDownload: () => void;
  savedSignatures?: SavedSignature[];
  onSaveSignature?: (dataUrl: string) => void;
  onDeleteSavedSignature?: (id: string) => void;
}

let sigIdCounter = 0;

export function DocumentViewer({
  open, onClose, fileUrl, fileName, onSign, alreadySigned, onDownload,
  savedSignatures = [], onSaveSignature, onDeleteSavedSignature,
}: DocumentViewerProps) {
  const [pages, setPages] = useState<HTMLCanvasElement[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sigMode, setSigMode] = useState(false);
  const [showSigPad, setShowSigPad] = useState(false);
  const [placedSignatures, setPlacedSignatures] = useState<PlacedSignature[]>([]);
  const [signing, setSigning] = useState(false);
  const [selectedSigId, setSelectedSigId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [resizing, setResizing] = useState<{ id: string; startX: number; startY: number; startW: number; startH: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const docAreaRef = useRef<HTMLDivElement>(null);

  const fileExt = fileName.split(".").pop()?.toLowerCase() || "";
  const isWordDoc = ["doc", "docx"].includes(fileExt);
  const isPdf = fileExt === "pdf";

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

  useEffect(() => {
    if (!pages[currentPage] || !displayCanvasRef.current) return;
    const src = pages[currentPage];
    const dest = displayCanvasRef.current;
    dest.width = src.width;
    dest.height = src.height;
    const ctx = dest.getContext("2d")!;
    ctx.drawImage(src, 0, 0);
  }, [pages, currentPage]);

  // When sigMode enabled and user clicks canvas, open pad
  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!sigMode || !displayCanvasRef.current) return;
    // Don't open pad if clicking on an existing sig
    setShowSigPad(true);
  }, [sigMode]);

  const handleSigSave = (dataUrl: string, saveForLater: boolean) => {
    // Place signature at center of current view
    const newSig: PlacedSignature = {
      id: `sig-${++sigIdCounter}`,
      pageIndex: currentPage,
      x: 50,
      y: 50,
      width: 180,
      height: 72,
      dataUrl,
    };
    setPlacedSignatures((prev) => [...prev, newSig]);
    setSelectedSigId(newSig.id);
    setShowSigPad(false);

    if (saveForLater && onSaveSignature) {
      onSaveSignature(dataUrl);
    }
  };

  const handleConfirmAll = async () => {
    if (placedSignatures.length === 0) return;
    setSigning(true);
    const success = await onSign(placedSignatures);
    setSigning(false);
    if (success) {
      setSigMode(false);
      setPlacedSignatures([]);
    }
  };

  const removeSig = (id: string) => {
    setPlacedSignatures((prev) => prev.filter((s) => s.id !== id));
    if (selectedSigId === id) setSelectedSigId(null);
  };

  // Drag handlers
  const handleMouseDown = (e: React.MouseEvent, sig: PlacedSignature) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedSigId(sig.id);
    const rect = docAreaRef.current?.getBoundingClientRect();
    if (!rect) return;
    setDragging({
      id: sig.id,
      offsetX: e.clientX - (rect.left + (sig.x / 100) * rect.width),
      offsetY: e.clientY - (rect.top + (sig.y / 100) * rect.height),
    });
  };

  const handleResizeDown = (e: React.MouseEvent, sig: PlacedSignature) => {
    e.stopPropagation();
    e.preventDefault();
    setResizing({ id: sig.id, startX: e.clientX, startY: e.clientY, startW: sig.width, startH: sig.height });
  };

  useEffect(() => {
    if (!dragging && !resizing) return;

    const handleMove = (e: MouseEvent) => {
      const rect = docAreaRef.current?.getBoundingClientRect();
      if (!rect) return;

      if (dragging) {
        const newX = ((e.clientX - dragging.offsetX - rect.left) / rect.width) * 100;
        const newY = ((e.clientY - dragging.offsetY - rect.top) / rect.height) * 100;
        setPlacedSignatures((prev) =>
          prev.map((s) => s.id === dragging.id ? { ...s, x: Math.max(0, Math.min(100, newX)), y: Math.max(0, Math.min(100, newY)) } : s)
        );
      }

      if (resizing) {
        const dx = e.clientX - resizing.startX;
        const dy = e.clientY - resizing.startY;
        setPlacedSignatures((prev) =>
          prev.map((s) => s.id === resizing.id ? { ...s, width: Math.max(60, resizing.startW + dx), height: Math.max(24, resizing.startH + dy) } : s)
        );
      }
    };

    const handleUp = () => {
      setDragging(null);
      setResizing(null);
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [dragging, resizing]);

  // Touch handlers for mobile drag
  const handleTouchStart = (e: React.TouchEvent, sig: PlacedSignature) => {
    e.stopPropagation();
    setSelectedSigId(sig.id);
    const rect = docAreaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const touch = e.touches[0];
    setDragging({
      id: sig.id,
      offsetX: touch.clientX - (rect.left + (sig.x / 100) * rect.width),
      offsetY: touch.clientY - (rect.top + (sig.y / 100) * rect.height),
    });
  };

  useEffect(() => {
    if (!dragging) return;
    const handleTouchMove = (e: TouchEvent) => {
      const rect = docAreaRef.current?.getBoundingClientRect();
      if (!rect) return;
      const touch = e.touches[0];
      const newX = ((touch.clientX - dragging.offsetX - rect.left) / rect.width) * 100;
      const newY = ((touch.clientY - dragging.offsetY - rect.top) / rect.height) * 100;
      setPlacedSignatures((prev) =>
        prev.map((s) => s.id === dragging.id ? { ...s, x: Math.max(0, Math.min(100, newX)), y: Math.max(0, Math.min(100, newY)) } : s)
      );
    };
    const handleTouchEnd = () => setDragging(null);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);
    return () => {
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [dragging]);

  const nextPage = () => setCurrentPage((p) => Math.min(p + 1, totalPages - 1));
  const prevPage = () => setCurrentPage((p) => Math.max(p - 1, 0));
  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));

  const currentPageSigs = placedSignatures.filter((s) => s.pageIndex === currentPage);
  const hasUnconfirmed = placedSignatures.length > 0;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-[95vw] w-full max-h-[95vh] h-full p-0 gap-0 flex flex-col" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{fileName}</DialogTitle></VisuallyHidden>

        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b bg-card shrink-0 flex-wrap gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="font-semibold text-foreground truncate text-sm">{fileName}</h3>
            {isPdf && totalPages > 0 && (
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                Page {currentPage + 1} of {totalPages}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {isPdf && (
              <>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={zoomOut}><ZoomOut className="h-4 w-4" /></Button>
                <span className="text-xs text-muted-foreground w-12 text-center">{Math.round(zoom * 100)}%</span>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={zoomIn}><ZoomIn className="h-4 w-4" /></Button>
                <div className="w-px h-5 bg-border mx-1" />
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={prevPage} disabled={currentPage === 0}><ChevronLeft className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={nextPage} disabled={currentPage >= totalPages - 1}><ChevronRight className="h-4 w-4" /></Button>
                <div className="w-px h-5 bg-border mx-1" />
              </>
            )}
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={onDownload}>
              <Download className="h-3.5 w-3.5 mr-1" /> Download
            </Button>
            {!alreadySigned && (
              <>
                <Button
                  size="sm"
                  className={`h-8 text-xs ${sigMode ? "bg-amber-500 hover:bg-amber-600 text-white" : ""}`}
                  onClick={() => {
                    if (sigMode) {
                      setSigMode(false);
                    } else {
                      setSigMode(true);
                      setShowSigPad(true);
                    }
                  }}
                  disabled={signing}
                >
                  <Pen className="h-3.5 w-3.5 mr-1" />
                  {sigMode ? "Cancel Sign" : "Sign"}
                </Button>
                {sigMode && (
                  <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => setShowSigPad(true)}>
                    + Add Signature
                  </Button>
                )}
              </>
            )}
            {hasUnconfirmed && (
              <Button size="sm" className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleConfirmAll} disabled={signing}>
                <Check className="h-3.5 w-3.5 mr-1" /> Confirm ({placedSignatures.length})
              </Button>
            )}
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}><X className="h-4 w-4" /></Button>
          </div>
        </div>

        {/* Document area */}
        <div ref={containerRef} className="flex-1 overflow-auto bg-muted/30 flex items-start justify-center p-4" onClick={() => setSelectedSigId(null)}>
          {loading && (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          {error && (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" size="sm" onClick={onDownload}><Download className="h-4 w-4 mr-1" /> Download Instead</Button>
            </div>
          )}

          {/* Word doc viewer */}
          {!loading && isWordDoc && fileUrl && (
            <div className="relative w-full h-full">
              <iframe
                src={`https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true`}
                className="w-full h-full rounded bg-white border-0"
                title={fileName}
              />
              {/* Overlay for Word doc signing */}
              {sigMode && (
                <div
                  ref={docAreaRef}
                  className="absolute inset-0 z-10"
                  style={{ cursor: "default" }}
                >
                  {currentPageSigs.map((sig) => (
                    <DraggableSignature
                      key={sig.id}
                      sig={sig}
                      selected={selectedSigId === sig.id}
                      onMouseDown={(e) => handleMouseDown(e, sig)}
                      onTouchStart={(e) => handleTouchStart(e, sig)}
                      onResizeDown={(e) => handleResizeDown(e, sig)}
                      onRemove={() => removeSig(sig.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PDF viewer */}
          {!loading && !error && isPdf && pages.length > 0 && (
            <div
              ref={docAreaRef}
              className="relative inline-block shadow-lg"
              style={{ cursor: sigMode && !dragging ? "default" : "default" }}
              onClick={(e) => e.stopPropagation()}
            >
              <canvas
                ref={displayCanvasRef}
                onClick={handleCanvasClick}
                style={{
                  width: `${(pages[currentPage]?.width || 800) / 2 * zoom}px`,
                  height: `${(pages[currentPage]?.height || 1100) / 2 * zoom}px`,
                }}
                className="bg-white rounded"
              />
              {/* Placed signatures on current page */}
              {currentPageSigs.map((sig) => (
                <DraggableSignature
                  key={sig.id}
                  sig={sig}
                  selected={selectedSigId === sig.id}
                  onMouseDown={(e) => handleMouseDown(e, sig)}
                  onTouchStart={(e) => handleTouchStart(e, sig)}
                  onResizeDown={(e) => handleResizeDown(e, sig)}
                  onRemove={() => removeSig(sig.id)}
                />
              ))}
              {sigMode && (
                <div className="absolute inset-0 border-2 border-dashed border-amber-400 rounded pointer-events-none" />
              )}
            </div>
          )}
        </div>

        {signing && (
          <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-50">
            <div className="flex items-center gap-2 bg-card px-4 py-3 rounded-lg shadow-lg">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="text-sm font-medium">Saving signatures...</span>
            </div>
          </div>
        )}

        {/* Signature Pad Dialog */}
        <Dialog open={showSigPad} onOpenChange={setShowSigPad}>
          <DialogContent className="sm:max-w-lg" aria-describedby={undefined}>
            <VisuallyHidden><DialogTitle>Create your signature</DialogTitle></VisuallyHidden>
            <SignaturePad
              onSave={handleSigSave}
              onCancel={() => setShowSigPad(false)}
              savedSignatures={savedSignatures}
              onDeleteSaved={onDeleteSavedSignature}
            />
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

// Draggable signature overlay component
function DraggableSignature({
  sig, selected, onMouseDown, onTouchStart, onResizeDown, onRemove,
}: {
  sig: PlacedSignature;
  selected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onTouchStart: (e: React.TouchEvent) => void;
  onResizeDown: (e: React.MouseEvent) => void;
  onRemove: () => void;
}) {
  return (
    <div
      className={`absolute group cursor-grab active:cursor-grabbing select-none ${selected ? "ring-2 ring-primary ring-offset-1" : ""}`}
      style={{
        left: `${sig.x}%`,
        top: `${sig.y}%`,
        transform: "translate(-50%, -50%)",
        width: `${sig.width}px`,
        height: `${sig.height}px`,
        zIndex: selected ? 20 : 10,
      }}
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      onClick={(e) => e.stopPropagation()}
    >
      <img
        src={sig.dataUrl}
        alt="Signature"
        className="w-full h-full object-contain pointer-events-none"
        draggable={false}
      />
      {/* Delete button */}
      <button
        className="absolute -top-3 -right-3 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-30"
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
      >
        <Trash2 className="h-3 w-3" />
      </button>
      {/* Resize handle */}
      <div
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity z-30"
        onMouseDown={onResizeDown}
      >
        <div className="w-3 h-3 border-b-2 border-r-2 border-primary/60 absolute bottom-0.5 right-0.5" />
      </div>
    </div>
  );
}

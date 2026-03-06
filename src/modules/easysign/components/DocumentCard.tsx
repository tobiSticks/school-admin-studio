import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { FileText, Download, Pen, Trash2, Eye, Clock, CheckCircle2, FileIcon } from "lucide-react";
import { format } from "date-fns";
import { DocumentViewer } from "./DocumentViewer";
import type { EasySignDocument, PlacedSignature, SavedSignature } from "../types";

interface DocumentCardProps {
  doc: EasySignDocument;
  currentUserId: string;
  onSign: (docId: string, signatures: PlacedSignature[]) => Promise<boolean>;
  onDelete: (doc: EasySignDocument) => void;
  onDownload: (filePath: string) => Promise<string | null>;
  savedSignatures?: SavedSignature[];
  onSaveSignature?: (dataUrl: string) => void;
  onDeleteSavedSignature?: (id: string) => void;
}

export function DocumentCard({ doc, currentUserId, onSign, onDelete, onDownload, savedSignatures, onSaveSignature, onDeleteSavedSignature }: DocumentCardProps) {
  const [showViewer, setShowViewer] = useState(false);
  const [viewerUrl, setViewerUrl] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const alreadySigned = doc.signatures?.some((s) => s.signer_id === currentUserId);
  const sigCount = doc.signatures?.length || 0;

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const getFileIcon = () => {
    if (doc.file_type === "pdf") return <FileText className="h-10 w-10 text-red-500" />;
    if (["doc", "docx"].includes(doc.file_type)) return <FileIcon className="h-10 w-10 text-blue-500" />;
    return <FileText className="h-10 w-10 text-muted-foreground" />;
  };

  const statusBadge = () => {
    if (doc.status === "signed" || sigCount > 0)
      return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200"><CheckCircle2 className="h-3 w-3 mr-1" />Signed ({sigCount})</Badge>;
    return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
  };

  const handleDownload = async () => {
    setDownloading(true);
    const url = await onDownload(doc.file_url);
    if (url) window.open(url, "_blank");
    setDownloading(false);
  };

  const handleOpenViewer = async () => {
    const url = await onDownload(doc.file_url);
    setViewerUrl(url);
    setShowViewer(true);
  };

  const handleSign = async (signatures: PlacedSignature[]) => {
    return onSign(doc.id, signatures);
  };

  return (
    <>
      <Card className="group hover:shadow-lg transition-all duration-300 border-border/60 hover:border-primary/30 cursor-pointer" onClick={handleOpenViewer}>
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 p-3 rounded-xl bg-muted/50 group-hover:bg-primary/5 transition-colors">{getFileIcon()}</div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">{doc.file_name}</h3>
              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span>{formatSize(doc.file_size)}</span><span>•</span>
                <span>{doc.file_type.toUpperCase()}</span><span>•</span>
                <span>{format(new Date(doc.created_at), "MMM dd, yyyy")}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Uploaded by {doc.uploader_name}</p>
              <div className="mt-2">{statusBadge()}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-border/40" onClick={(e) => e.stopPropagation()}>
            <Button variant="outline" size="sm" onClick={handleDownload} disabled={downloading}><Download className="h-3.5 w-3.5 mr-1" /> Download</Button>
            <Button variant="outline" size="sm" onClick={handleOpenViewer}><Eye className="h-3.5 w-3.5 mr-1" /> Open</Button>
            {!alreadySigned && (
              <Button size="sm" onClick={handleOpenViewer} className="bg-primary hover:bg-primary/90"><Pen className="h-3.5 w-3.5 mr-1" /> Sign</Button>
            )}
            {doc.uploaded_by === currentUserId && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete document?</AlertDialogTitle>
                    <AlertDialogDescription>This will permanently delete "{doc.file_name}" and all its signatures.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => onDelete(doc)}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardContent>
      </Card>

      <DocumentViewer
        open={showViewer}
        onClose={() => setShowViewer(false)}
        fileUrl={viewerUrl}
        fileName={doc.file_name}
        onSign={handleSign}
        alreadySigned={!!alreadySigned}
        onDownload={handleDownload}
        savedSignatures={savedSignatures}
        onSaveSignature={onSaveSignature}
        onDeleteSavedSignature={onDeleteSavedSignature}
        existingSignatures={doc.signatures || []}
      />
    </>
  );
}

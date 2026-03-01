import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { FileText, Download, Pen, Trash2, Eye, Clock, CheckCircle2, FileIcon } from "lucide-react";
import { format } from "date-fns";
import { SignaturePad } from "./SignaturePad";
import type { EasySignDocument } from "../types";

interface DocumentCardProps {
  doc: EasySignDocument;
  currentUserId: string;
  onSign: (docId: string, sigData: string) => Promise<boolean>;
  onDelete: (doc: EasySignDocument) => void;
  onDownload: (filePath: string) => Promise<string | null>;
}

export function DocumentCard({ doc, currentUserId, onSign, onDelete, onDownload }: DocumentCardProps) {
  const [showSign, setShowSign] = useState(false);
  const [showSigs, setShowSigs] = useState(false);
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

  const handleSign = async (sigData: string) => {
    const ok = await onSign(doc.id, sigData);
    if (ok) setShowSign(false);
  };

  return (
    <>
      <Card className="group hover:shadow-lg transition-all duration-300 border-border/60 hover:border-primary/30">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 p-3 rounded-xl bg-muted/50 group-hover:bg-primary/5 transition-colors">
              {getFileIcon()}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">{doc.file_name}</h3>
              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span>{formatSize(doc.file_size)}</span>
                <span>•</span>
                <span>{doc.file_type.toUpperCase()}</span>
                <span>•</span>
                <span>{format(new Date(doc.created_at), "MMM dd, yyyy")}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Uploaded by {doc.uploader_name}
              </p>
              <div className="mt-2">{statusBadge()}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-border/40">
            <Button variant="outline" size="sm" onClick={handleDownload} disabled={downloading}>
              <Download className="h-3.5 w-3.5 mr-1" /> Download
            </Button>
            {!alreadySigned && (
              <Button size="sm" onClick={() => setShowSign(true)} className="bg-primary hover:bg-primary/90">
                <Pen className="h-3.5 w-3.5 mr-1" /> Sign
              </Button>
            )}
            {sigCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setShowSigs(true)}>
                <Eye className="h-3.5 w-3.5 mr-1" /> View Signatures
              </Button>
            )}
            {doc.uploaded_by === currentUserId && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete document?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete "{doc.file_name}" and all its signatures.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => onDelete(doc)}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Sign Dialog */}
      <Dialog open={showSign} onOpenChange={setShowSign}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Sign: {doc.file_name}</DialogTitle>
          </DialogHeader>
          <SignaturePad onSave={handleSign} onCancel={() => setShowSign(false)} />
        </DialogContent>
      </Dialog>

      {/* View Signatures Dialog */}
      <Dialog open={showSigs} onOpenChange={setShowSigs}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Signatures for {doc.file_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[400px] overflow-y-auto">
            {doc.signatures?.map((sig) => (
              <div key={sig.id} className="border rounded-lg p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-foreground">{sig.signer_name}</p>
                    {sig.signer_email && <p className="text-xs text-muted-foreground">{sig.signer_email}</p>}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(sig.signed_at), "MMM dd, yyyy h:mm a")}
                  </p>
                </div>
                <img src={sig.signature_data} alt={`Signature by ${sig.signer_name}`} className="max-h-[80px] border rounded" />
              </div>
            ))}
            {(!doc.signatures || doc.signatures.length === 0) && (
              <p className="text-center text-muted-foreground py-6">No signatures yet</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

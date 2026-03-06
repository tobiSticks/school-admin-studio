import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, FileText, CheckCircle2, Clock, Search, PenTool } from "lucide-react";
import { useEasySign } from "../hooks/useEasySign";
import { useToast } from "@/hooks/use-toast";
import { DocumentCard } from "../components/DocumentCard";
import type { PlacedSignature } from "../types";
import type { PlacedSignature } from "../types";

const ACCEPTED_TYPES = ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export default function EasySignPage() {
  const {
    documents, loading, currentUser, savedSignatures,
    uploadDocument, signDocument, deleteDocument, getDownloadUrl,
    saveSignature, deleteSavedSignature,
  } = useEasySign();
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (!currentUser) {
      toast({ title: "Not ready", description: "Please wait for your session to load.", variant: "destructive" });
      return;
    }
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const result = await uploadDocument(files[i]);
        if (!result) {
          console.warn("[EasySign] Upload returned null for:", files[i].name);
        }
      }
    } catch (err: any) {
      console.error("[EasySign] Upload error:", err);
      toast({ title: "Upload failed", description: err?.message || "An unexpected error occurred.", variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const filtered = documents.filter((d) =>
    d.file_name.toLowerCase().includes(search.toLowerCase()) ||
    d.uploader_name.toLowerCase().includes(search.toLowerCase())
  );

  const pending = filtered.filter((d) => !d.signatures?.length);
  const signed = filtered.filter((d) => d.signatures && d.signatures.length > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <PenTool className="h-7 w-7 text-primary" />
            EasySign
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Upload, sign, and manage documents electronically</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search documents..." className="pl-9 w-[240px]" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <input ref={fileRef} type="file" accept={ACCEPTED_TYPES} multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Upload className="h-4 w-4 mr-2" />{uploading ? "Uploading..." : "Upload"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border rounded-xl p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-primary/10"><FileText className="h-5 w-5 text-primary" /></div>
          <div><p className="text-2xl font-bold text-foreground">{documents.length}</p><p className="text-xs text-muted-foreground">Total Documents</p></div>
        </div>
        <div className="bg-card border rounded-xl p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-500/10"><Clock className="h-5 w-5 text-amber-500" /></div>
          <div><p className="text-2xl font-bold text-foreground">{pending.length}</p><p className="text-xs text-muted-foreground">Pending Signature</p></div>
        </div>
        <div className="bg-card border rounded-xl p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10"><CheckCircle2 className="h-5 w-5 text-emerald-500" /></div>
          <div><p className="text-2xl font-bold text-foreground">{signed.length}</p><p className="text-xs text-muted-foreground">Signed</p></div>
        </div>
      </div>

      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
          dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
      >
        <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
        <p className="text-sm font-medium text-foreground">Drag & drop documents here, or click to browse</p>
        <p className="text-xs text-muted-foreground mt-1">Supports PDF, DOC, DOCX — Max 20MB</p>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({filtered.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="signed">Signed ({signed.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
          <DocumentList docs={filtered} currentUserId={currentUser?.id || ""} onSign={signDocument} onDelete={deleteDocument} onDownload={getDownloadUrl} savedSignatures={savedSignatures} onSaveSignature={saveSignature} onDeleteSavedSignature={deleteSavedSignature} />
        </TabsContent>
        <TabsContent value="pending" className="mt-4">
          <DocumentList docs={pending} currentUserId={currentUser?.id || ""} onSign={signDocument} onDelete={deleteDocument} onDownload={getDownloadUrl} savedSignatures={savedSignatures} onSaveSignature={saveSignature} onDeleteSavedSignature={deleteSavedSignature} />
        </TabsContent>
        <TabsContent value="signed" className="mt-4">
          <DocumentList docs={signed} currentUserId={currentUser?.id || ""} onSign={signDocument} onDelete={deleteDocument} onDownload={getDownloadUrl} savedSignatures={savedSignatures} onSaveSignature={saveSignature} onDeleteSavedSignature={deleteSavedSignature} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DocumentList({ docs, currentUserId, onSign, onDelete, onDownload, savedSignatures, onSaveSignature, onDeleteSavedSignature }: {
  docs: any[];
  currentUserId: string;
  onSign: (docId: string, signatures: PlacedSignature[]) => Promise<boolean>;
  onDelete: (doc: any) => void;
  onDownload: (filePath: string) => Promise<string | null>;
  savedSignatures: any[];
  onSaveSignature: (dataUrl: string) => void;
  onDeleteSavedSignature: (id: string) => void;
}) {
  if (!docs.length) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No documents found</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {docs.map((doc) => (
        <DocumentCard
          key={doc.id}
          doc={doc}
          currentUserId={currentUserId}
          onSign={onSign}
          onDelete={onDelete}
          onDownload={onDownload}
          savedSignatures={savedSignatures}
          onSaveSignature={onSaveSignature}
          onDeleteSavedSignature={onDeleteSavedSignature}
        />
      ))}
    </div>
  );
}

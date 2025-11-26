import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Receipt, Plus, Search, FileText, Settings } from 'lucide-react';
import { ReceiptProvider } from '../contexts/ReceiptContext';
import { ReceiptStats } from '../components/ReceiptStats';
import { ReceiptList } from '../components/ReceiptList';
import { GenerateReceiptForm } from '../components/GenerateReceiptForm';
import { ReceiptPreview } from '../components/ReceiptPreview';
import { VerifyReceipt } from '../components/VerifyReceipt';
import { CancelReceiptDialog } from '../components/CancelReceiptDialog';
import { Receipt as ReceiptType } from '../types';

function ReceiptManagementContent() {
  const [activeTab, setActiveTab] = useState('list');
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptType | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const handleViewReceipt = (receipt: ReceiptType) => {
    setSelectedReceipt(receipt);
    setPreviewOpen(true);
  };

  const handlePrintReceipt = (receipt: ReceiptType) => {
    setSelectedReceipt(receipt);
    setPreviewOpen(true);
  };

  const handleCancelReceipt = (receipt: ReceiptType) => {
    setSelectedReceipt(receipt);
    setCancelDialogOpen(true);
  };

  const handleReceiptGenerated = () => {
    setActiveTab('list');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Receipt className="h-8 w-8 text-primary" />
            Receipt Management
          </h1>
          <p className="text-muted-foreground">
            Generate, manage, and verify payment receipts
          </p>
        </div>
      </div>

      <ReceiptStats />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
          <TabsTrigger value="list" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">All Receipts</span>
          </TabsTrigger>
          <TabsTrigger value="generate" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Generate</span>
          </TabsTrigger>
          <TabsTrigger value="verify" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Verify</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Settings</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <ReceiptList
            onViewReceipt={handleViewReceipt}
            onPrintReceipt={handlePrintReceipt}
            onCancelReceipt={handleCancelReceipt}
          />
        </TabsContent>

        <TabsContent value="generate">
          <GenerateReceiptForm onReceiptGenerated={handleReceiptGenerated} />
        </TabsContent>

        <TabsContent value="verify">
          <VerifyReceipt onViewReceipt={handleViewReceipt} />
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="font-semibold mb-4">Receipt Template Settings</h3>
              <p className="text-sm text-muted-foreground">
                Configure your school's receipt template including logo, colors, and footer text.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Coming soon...
              </p>
            </div>
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="font-semibold mb-4">Fee Structure</h3>
              <p className="text-sm text-muted-foreground">
                Manage fee types, amounts, and payment schedules for different classes.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Coming soon...
              </p>
            </div>
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="font-semibold mb-4">Bank Accounts</h3>
              <p className="text-sm text-muted-foreground">
                Configure bank accounts for receiving payments and reconciliation.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Coming soon...
              </p>
            </div>
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="font-semibold mb-4">Receipt Number Format</h3>
              <p className="text-sm text-muted-foreground">
                Customize the format of receipt numbers generated by the system.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Coming soon...
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <ReceiptPreview
        receipt={selectedReceipt}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />

      <CancelReceiptDialog
        receipt={selectedReceipt}
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
      />
    </div>
  );
}

export default function ReceiptManagement() {
  return (
    <ReceiptProvider>
      <ReceiptManagementContent />
    </ReceiptProvider>
  );
}

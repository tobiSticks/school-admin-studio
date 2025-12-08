import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Receipt } from 'lucide-react';
import { useReceipt } from '../contexts/ReceiptContext';
import { FeeItem, PaymentMethod, AcademicTerm } from '../types';
import { formatCurrency } from '../lib/utils';
import { getCurrencySymbol } from '@/lib/currency';
import { classOptions, sectionOptions, feeTypeOptions, paymentMethodOptions } from '../data/mockData';
import { toast } from 'sonner';

interface GenerateReceiptFormProps {
  onReceiptGenerated: () => void;
}

export function GenerateReceiptForm({ onReceiptGenerated }: GenerateReceiptFormProps) {
  const { generateReceipt } = useReceipt();
  
  const [formData, setFormData] = useState({
    studentName: '',
    admissionNumber: '',
    className: '',
    section: '',
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    paymentMethod: 'cash' as PaymentMethod,
    transactionRef: '',
    bankName: '',
    chequeNumber: '',
    academicYear: '2024/2025',
    term: 'first' as AcademicTerm,
    issuedBy: '',
    amountPaid: 0,
    notes: '',
  });

  const [feeItems, setFeeItems] = useState<FeeItem[]>([
    { id: '1', name: '', type: 'tuition', amount: 0, quantity: 1, subtotal: 0 }
  ]);

  const handleAddFeeItem = () => {
    setFeeItems(prev => [
      ...prev,
      { id: String(prev.length + 1), name: '', type: 'tuition', amount: 0, quantity: 1, subtotal: 0 }
    ]);
  };

  const handleRemoveFeeItem = (id: string) => {
    if (feeItems.length > 1) {
      setFeeItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleFeeItemChange = (id: string, field: string, value: string | number) => {
    setFeeItems(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'amount' || field === 'quantity') {
          updated.subtotal = Number(updated.amount) * Number(updated.quantity);
        }
        if (field === 'type') {
          const feeType = feeTypeOptions.find(f => f.value === value);
          updated.name = feeType?.label || '';
        }
        return updated;
      }
      return item;
    }));
  };

  const totalAmount = feeItems.reduce((sum, item) => sum + item.subtotal, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.studentName || !formData.admissionNumber || !formData.className) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (feeItems.some(item => !item.name || item.amount <= 0)) {
      toast.error('Please complete all fee items');
      return;
    }

    const amountPaid = formData.amountPaid || totalAmount;

    generateReceipt({
      ...formData,
      feeItems,
      totalAmount,
      amountPaid,
      balance: totalAmount - amountPaid,
    });

    // Reset form
    setFormData({
      studentName: '',
      admissionNumber: '',
      className: '',
      section: '',
      parentName: '',
      parentPhone: '',
      parentEmail: '',
      paymentMethod: 'cash',
      transactionRef: '',
      bankName: '',
      chequeNumber: '',
      academicYear: '2024/2025',
      term: 'first',
      issuedBy: '',
      amountPaid: 0,
      notes: '',
    });
    setFeeItems([{ id: '1', name: '', type: 'tuition', amount: 0, quantity: 1, subtotal: 0 }]);
    
    onReceiptGenerated();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Generate New Receipt
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Student Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Student Information</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="studentName">Student Name *</Label>
                <Input
                  id="studentName"
                  value={formData.studentName}
                  onChange={(e) => setFormData(prev => ({ ...prev, studentName: e.target.value }))}
                  placeholder="Enter student name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admissionNumber">Admission Number *</Label>
                <Input
                  id="admissionNumber"
                  value={formData.admissionNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, admissionNumber: e.target.value }))}
                  placeholder="ADM/2024/0001"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="className">Class *</Label>
                <Select value={formData.className} onValueChange={(v) => setFormData(prev => ({ ...prev, className: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classOptions.map(cls => (
                      <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="section">Section</Label>
                <Select value={formData.section} onValueChange={(v) => setFormData(prev => ({ ...prev, section: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select section" />
                  </SelectTrigger>
                  <SelectContent>
                    {sectionOptions.map(sec => (
                      <SelectItem key={sec} value={sec}>{sec}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Parent/Guardian Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Parent/Guardian Information</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="parentName">Parent/Guardian Name</Label>
                <Input
                  id="parentName"
                  value={formData.parentName}
                  onChange={(e) => setFormData(prev => ({ ...prev, parentName: e.target.value }))}
                  placeholder="Enter parent name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parentPhone">Phone Number</Label>
                <Input
                  id="parentPhone"
                  value={formData.parentPhone}
                  onChange={(e) => setFormData(prev => ({ ...prev, parentPhone: e.target.value }))}
                  placeholder="+234 XXX XXX XXXX"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parentEmail">Email</Label>
                <Input
                  id="parentEmail"
                  type="email"
                  value={formData.parentEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, parentEmail: e.target.value }))}
                  placeholder="email@example.com"
                />
              </div>
            </div>
          </div>

          {/* Fee Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">Fee Items</h3>
              <Button type="button" variant="outline" size="sm" onClick={handleAddFeeItem}>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
            <div className="space-y-3">
              {feeItems.map((item, index) => (
                <div key={item.id} className="grid gap-3 md:grid-cols-5 items-end p-3 border rounded-lg">
                  <div className="space-y-2">
                    <Label>Fee Type</Label>
                    <Select value={item.type} onValueChange={(v) => handleFeeItemChange(item.id, 'type', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {feeTypeOptions.map(fee => (
                          <SelectItem key={fee.value} value={fee.value}>{fee.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Input
                      value={item.name}
                      onChange={(e) => handleFeeItemChange(item.id, 'name', e.target.value)}
                      placeholder="Fee description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Amount ({getCurrencySymbol()})</Label>
                    <Input
                      type="number"
                      value={item.amount || ''}
                      onChange={(e) => handleFeeItemChange(item.id, 'amount', Number(e.target.value))}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Qty</Label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleFeeItemChange(item.id, 'quantity', Number(e.target.value))}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 text-right font-medium">
                      {formatCurrency(item.subtotal)}
                    </div>
                    {feeItems.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveFeeItem(item.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end text-lg font-bold">
              Total: {formatCurrency(totalAmount)}
            </div>
          </div>

          {/* Payment Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Payment Details</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select value={formData.paymentMethod} onValueChange={(v) => setFormData(prev => ({ ...prev, paymentMethod: v as PaymentMethod }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentMethodOptions.map(method => (
                      <SelectItem key={method.value} value={method.value}>{method.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="amountPaid">Amount Paid ({getCurrencySymbol()})</Label>
                <Input
                  id="amountPaid"
                  type="number"
                  value={formData.amountPaid || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, amountPaid: Number(e.target.value) }))}
                  placeholder={String(totalAmount)}
                />
              </div>
              {(formData.paymentMethod === 'bank_transfer' || formData.paymentMethod === 'pos' || formData.paymentMethod === 'online' || formData.paymentMethod === 'mobile_money') && (
                <div className="space-y-2">
                  <Label htmlFor="transactionRef">Transaction Reference</Label>
                  <Input
                    id="transactionRef"
                    value={formData.transactionRef}
                    onChange={(e) => setFormData(prev => ({ ...prev, transactionRef: e.target.value }))}
                    placeholder="Enter reference"
                  />
                </div>
              )}
              {(formData.paymentMethod === 'bank_transfer' || formData.paymentMethod === 'cheque') && (
                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    value={formData.bankName}
                    onChange={(e) => setFormData(prev => ({ ...prev, bankName: e.target.value }))}
                    placeholder="Enter bank name"
                  />
                </div>
              )}
              {formData.paymentMethod === 'cheque' && (
                <div className="space-y-2">
                  <Label htmlFor="chequeNumber">Cheque Number</Label>
                  <Input
                    id="chequeNumber"
                    value={formData.chequeNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, chequeNumber: e.target.value }))}
                    placeholder="Enter cheque number"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Academic Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Academic Information</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="academicYear">Academic Year</Label>
                <Select value={formData.academicYear} onValueChange={(v) => setFormData(prev => ({ ...prev, academicYear: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2023/2024">2023/2024</SelectItem>
                    <SelectItem value="2024/2025">2024/2025</SelectItem>
                    <SelectItem value="2025/2026">2025/2026</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="term">Term</Label>
                <Select value={formData.term} onValueChange={(v) => setFormData(prev => ({ ...prev, term: v as AcademicTerm }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select term" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="first">First Term</SelectItem>
                    <SelectItem value="second">Second Term</SelectItem>
                    <SelectItem value="third">Third Term</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="issuedBy">Issued By</Label>
                <Input
                  id="issuedBy"
                  value={formData.issuedBy}
                  onChange={(e) => setFormData(prev => ({ ...prev, issuedBy: e.target.value }))}
                  placeholder="Enter your name"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Add any additional notes..."
              rows={3}
            />
          </div>

          {/* Balance Notice */}
          {formData.amountPaid > 0 && formData.amountPaid < totalAmount && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 font-medium">
                Outstanding Balance: {formatCurrency(totalAmount - formData.amountPaid)}
              </p>
            </div>
          )}

          <Button type="submit" className="w-full" size="lg">
            <Receipt className="h-5 w-5 mr-2" />
            Generate Receipt
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

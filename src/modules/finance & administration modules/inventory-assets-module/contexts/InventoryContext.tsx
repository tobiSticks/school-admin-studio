import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Asset, MaintenanceRecord, Supplier, PurchaseOrder, DisposalRecord } from '../types';
import { mockAssets, mockMaintenanceRecords, mockSuppliers, mockPurchaseOrders, mockDisposalRecords } from '../data/mockData';
import { calculateDepreciation } from '../lib/utils';

interface InventoryContextType {
  assets: Asset[];
  maintenanceRecords: MaintenanceRecord[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  disposalRecords: DisposalRecord[];
  addAsset: (asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  deleteAsset: (id: string) => void;
  addMaintenanceRecord: (record: Omit<MaintenanceRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMaintenanceRecord: (id: string, updates: Partial<MaintenanceRecord>) => void;
  addSupplier: (supplier: Omit<Supplier, 'id' | 'createdAt'>) => void;
  updateSupplier: (id: string, updates: Partial<Supplier>) => void;
  addPurchaseOrder: (order: Omit<PurchaseOrder, 'id' | 'createdAt'>) => void;
  updatePurchaseOrder: (id: string, updates: Partial<PurchaseOrder>) => void;
  addDisposalRecord: (record: Omit<DisposalRecord, 'id' | 'createdAt'>) => void;
  refreshAssetValues: () => void;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider = ({ children }: { children: ReactNode }) => {
  const [assets, setAssets] = useState<Asset[]>(mockAssets);
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>(mockMaintenanceRecords);
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(mockPurchaseOrders);
  const [disposalRecords, setDisposalRecords] = useState<DisposalRecord[]>(mockDisposalRecords);

  const addAsset = (asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newAsset: Asset = {
      ...asset,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setAssets(prev => [...prev, newAsset]);
  };

  const updateAsset = (id: string, updates: Partial<Asset>) => {
    setAssets(prev =>
      prev.map(asset =>
        asset.id === id
          ? { ...asset, ...updates, updatedAt: new Date().toISOString() }
          : asset
      )
    );
  };

  const deleteAsset = (id: string) => {
    setAssets(prev => prev.filter(asset => asset.id !== id));
  };

  const addMaintenanceRecord = (record: Omit<MaintenanceRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newRecord: MaintenanceRecord = {
      ...record,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setMaintenanceRecords(prev => [...prev, newRecord]);
  };

  const updateMaintenanceRecord = (id: string, updates: Partial<MaintenanceRecord>) => {
    setMaintenanceRecords(prev =>
      prev.map(record =>
        record.id === id
          ? { ...record, ...updates, updatedAt: new Date().toISOString() }
          : record
      )
    );
  };

  const addSupplier = (supplier: Omit<Supplier, 'id' | 'createdAt'>) => {
    const newSupplier: Supplier = {
      ...supplier,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setSuppliers(prev => [...prev, newSupplier]);
  };

  const updateSupplier = (id: string, updates: Partial<Supplier>) => {
    setSuppliers(prev =>
      prev.map(supplier =>
        supplier.id === id ? { ...supplier, ...updates } : supplier
      )
    );
  };

  const addPurchaseOrder = (order: Omit<PurchaseOrder, 'id' | 'createdAt'>) => {
    const newOrder: PurchaseOrder = {
      ...order,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setPurchaseOrders(prev => [...prev, newOrder]);
  };

  const updatePurchaseOrder = (id: string, updates: Partial<PurchaseOrder>) => {
    setPurchaseOrders(prev =>
      prev.map(order =>
        order.id === id ? { ...order, ...updates } : order
      )
    );
  };

  const addDisposalRecord = (record: Omit<DisposalRecord, 'id' | 'createdAt'>) => {
    const newRecord: DisposalRecord = {
      ...record,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setDisposalRecords(prev => [...prev, newRecord]);
  };

  const refreshAssetValues = () => {
    setAssets(prev =>
      prev.map(asset => ({
        ...asset,
        currentValue: calculateDepreciation(
          asset.purchasePrice,
          asset.depreciationRate,
          asset.purchaseDate
        ),
        updatedAt: new Date().toISOString(),
      }))
    );
  };

  return (
    <InventoryContext.Provider
      value={{
        assets,
        maintenanceRecords,
        suppliers,
        purchaseOrders,
        disposalRecords,
        addAsset,
        updateAsset,
        deleteAsset,
        addMaintenanceRecord,
        updateMaintenanceRecord,
        addSupplier,
        updateSupplier,
        addPurchaseOrder,
        updatePurchaseOrder,
        addDisposalRecord,
        refreshAssetValues,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within InventoryProvider');
  }
  return context;
};

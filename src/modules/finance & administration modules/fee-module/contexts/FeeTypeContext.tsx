import { createContext, useContext, useState, ReactNode } from "react";


interface FeeTypeContextType {
  feeTypes: string[];
  addFeeType: (feeType: string) => void;
  deleteFeeType: (feeType: string) => void;
  deleteAllFeeTypes: () => void;
}

const FeeTypeContext = createContext<FeeTypeContextType | undefined>(undefined);

const defaultFeeTypes = [
  "School Fees",
  "Text Books",
  "Uniform",
  "Certificate",
  "Books/Writing Material",
];

export const FeeTypeProvider = ({ children }: { children: ReactNode }) => {
  const [feeTypes, setFeeTypes] = useState<string[]>(defaultFeeTypes);

  const addFeeType = (feeType: string) => {
    if (!feeTypes.includes(feeType.trim())) {
      setFeeTypes([...feeTypes, feeType.trim()]);
    }
  };

  const deleteFeeType = (feeType: string) => {
    setFeeTypes(feeTypes.filter((ft) => ft !== feeType));
  };

  const deleteAllFeeTypes = () => {
    setFeeTypes([]);
  };

  return (
    <FeeTypeContext.Provider
      value={{ feeTypes, addFeeType, deleteFeeType, deleteAllFeeTypes }}
    >
      {children}
    </FeeTypeContext.Provider>
  );
};

export const useFeeTypes = () => {
  const context = useContext(FeeTypeContext);
  if (context === undefined) {
    throw new Error("useFeeTypes must be used within a FeeTypeProvider");
  }
  return context;
};

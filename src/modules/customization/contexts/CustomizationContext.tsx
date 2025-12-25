import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { CustomizationSettings, defaultCustomizationSettings } from '../types';

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

interface CustomizationContextType {
  customization: CustomizationSettings;
  updateCustomization: <K extends keyof CustomizationSettings>(
    category: K,
    updates: DeepPartial<CustomizationSettings[K]>
  ) => void;
  resetCustomization: (category?: keyof CustomizationSettings) => void;
  exportSettings: () => string;
  importSettings: (json: string) => boolean;
  isLoading: boolean;
}

const CustomizationContext = createContext<CustomizationContextType | undefined>(undefined);

const STORAGE_KEY = 'app_customization_settings';

// Deep merge utility
function deepMerge<T extends object>(target: T, source: DeepPartial<T>): T {
  const output = { ...target };
  
  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      const sourceValue = source[key];
      const targetValue = target[key];
      
      if (
        sourceValue !== null &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue !== null &&
        typeof targetValue === 'object' &&
        !Array.isArray(targetValue)
      ) {
        (output as any)[key] = deepMerge(targetValue as object, sourceValue as DeepPartial<typeof targetValue>);
      } else if (sourceValue !== undefined) {
        (output as any)[key] = sourceValue;
      }
    }
  }
  
  return output;
}

export const CustomizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [customization, setCustomization] = useState<CustomizationSettings>(defaultCustomizationSettings);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCustomization(deepMerge(defaultCustomizationSettings, parsed));
      } catch {
        setCustomization(defaultCustomizationSettings);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customization));
    }
  }, [customization, isLoading]);

  const updateCustomization = useCallback(<K extends keyof CustomizationSettings>(
    category: K,
    updates: DeepPartial<CustomizationSettings[K]>
  ) => {
    setCustomization((prev) => ({
      ...prev,
      [category]: deepMerge(prev[category], updates),
    }));
  }, []);

  const resetCustomization = useCallback((category?: keyof CustomizationSettings) => {
    if (category) {
      setCustomization((prev) => ({
        ...prev,
        [category]: defaultCustomizationSettings[category],
      }));
    } else {
      setCustomization(defaultCustomizationSettings);
    }
  }, []);

  const exportSettings = useCallback(() => {
    return JSON.stringify(customization, null, 2);
  }, [customization]);

  const importSettings = useCallback((json: string): boolean => {
    try {
      const parsed = JSON.parse(json);
      setCustomization(deepMerge(defaultCustomizationSettings, parsed));
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <CustomizationContext.Provider 
      value={{ 
        customization, 
        updateCustomization, 
        resetCustomization, 
        exportSettings,
        importSettings,
        isLoading 
      }}
    >
      {children}
    </CustomizationContext.Provider>
  );
};

export const useCustomization = () => {
  const context = useContext(CustomizationContext);
  if (!context) {
    throw new Error('useCustomization must be used within a CustomizationProvider');
  }
  return context;
};

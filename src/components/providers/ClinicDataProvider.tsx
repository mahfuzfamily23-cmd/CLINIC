import { createContext, ReactNode, useContext } from 'react';
import { useClinicData } from '../../hooks/useClinicData';

type ContextValue = ReturnType<typeof useClinicData>;
const ClinicDataContext = createContext<ContextValue | null>(null);

export function ClinicDataProvider({ children }: { children: ReactNode }) {
  const value = useClinicData();
  return <ClinicDataContext.Provider value={value}>{children}</ClinicDataContext.Provider>;
}

export function useClinic() {
  const context = useContext(ClinicDataContext);
  if (!context) throw new Error('useClinic must be used inside ClinicDataProvider');
  return context;
}

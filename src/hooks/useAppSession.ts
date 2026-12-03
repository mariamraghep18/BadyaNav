import { useContext } from 'react';
import type { AppSessionContextValue } from '@/context/AppSessionContext';
import { AppSessionContext } from '@/context/sessionContextDef';

export function useAppSession(): AppSessionContextValue {
  const ctx = useContext(AppSessionContext);
  if (!ctx) {
    throw new Error('useAppSession must be used within an AppSessionContextProvider.');
  }
  return ctx;
}

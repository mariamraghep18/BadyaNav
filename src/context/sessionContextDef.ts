import { createContext } from 'react';
import type { AppSessionContextValue } from './AppSessionContext';

export const AppSessionContext = createContext<AppSessionContextValue | null>(null);

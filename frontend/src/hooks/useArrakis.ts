import { useContext } from 'react';
import { ArrakisContext } from '../context/ArrakisContext';

export function useArrakis() {
  const ctx = useContext(ArrakisContext);
  if (!ctx) {
    throw new Error('useArrakis must be used inside ArrakisProvider');
  }
  return ctx;
}

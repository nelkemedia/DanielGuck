import { useState, useCallback } from 'react';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
}

let toastId = 0;

// Simple global toast state using a custom event
type Listener = (toast: ToastMessage) => void;
const listeners: Listener[] = [];

export function toast(msg: Omit<ToastMessage, 'id'>) {
  const t: ToastMessage = { ...msg, id: String(++toastId) };
  listeners.forEach((l) => l(t));
}

export function useToastListener() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const subscribe = useCallback(() => {
    const handler = (t: ToastMessage) => {
      setToasts((prev) => [...prev, t]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== t.id));
      }, 4000);
    };
    listeners.push(handler);
    return () => {
      const idx = listeners.indexOf(handler);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }, []);

  return { toasts, subscribe };
}

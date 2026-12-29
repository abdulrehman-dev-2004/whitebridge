'use client';
// Toast queue + `useToast()` hook.
import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Icon from './Icon';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const seq = useRef(0);

  const toast = useCallback((message, type = 'ok') => {
    const id = ++seq.current;
    setToasts(list => [...list, { id, message, type, out: false }]);
    setTimeout(() => {
      setToasts(list => list.map(x => (x.id === id ? { ...x, out: true } : x)));
      setTimeout(() => setToasts(list => list.filter(x => x.id !== id)), 280);
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div id="toast-root" aria-live="polite">
        {toasts.map(x => (
          <div key={x.id} className={`toast ${x.type}${x.out ? ' out' : ''}`}>
            <Icon name={x.type === 'err' ? 'alert' : 'checkCircle'} size={18} />
            <span>{x.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

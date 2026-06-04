import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { ToastViewport } from '../components/ui/Toast.jsx';

const ToastContext = createContext(null);

function makeId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toastsRef = useRef([]);
  toastsRef.current = toasts;
  const timers = useRef(new Map());

  const removeToast = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    const tm = timers.current.get(id);
    if (tm) clearTimeout(tm);
    timers.current.delete(id);
  }, []);

  const pushToast = useCallback(
    (toast) => {
      const trimmedTitle = (toast.title ?? '').trim();
      const trimmedMessage = (toast.message ?? '').trim();

      // De-duplication: Prevent toast flooding by blocking duplicate titles + messages
      const isDuplicate = toastsRef.current.some(
        (t) => t.title.trim() === trimmedTitle && t.message.trim() === trimmedMessage
      );
      if (isDuplicate) {
        return null; 
      }

      const id = makeId();
      const ttl = toast.ttlMs ?? 2800;
      const payload = {
        id,
        type: toast.type ?? 'info',
        title: toast.title ?? '',
        message: toast.message ?? '',
      };
      
      // Strict clutter control: limit maximum active toast stack to 2
      setToasts((t) => [payload, ...t].slice(0, 2));
      const tm = setTimeout(() => removeToast(id), ttl);
      timers.current.set(id, tm);
      return id;
    },
    [removeToast],
  );

  const value = useMemo(() => ({ toasts, pushToast, removeToast }), [toasts, pushToast, removeToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}


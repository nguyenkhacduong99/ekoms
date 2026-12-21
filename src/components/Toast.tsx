import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Check, Undo2 } from 'lucide-react';

interface ToastMsg { id: number; text: string; undo?: () => void }
const Ctx = createContext<(text: string, undo?: () => void) => void>(() => {});

export const useToast = () => useContext(Ctx);

/** Lightweight confirmation toasts with optional Undo, announced politely to screen readers. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<ToastMsg | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((text: string, undo?: () => void) => {
    clearTimeout(timer.current);
    setMsg({ id: Date.now(), text, undo });
    timer.current = setTimeout(() => setMsg(null), undo ? 5000 : 2600);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {msg ? (
          <div className="toast" key={msg.id}>
            <Check size={16} aria-hidden />
            <span>{msg.text}</span>
            {msg.undo ? (
              <button className="toast-undo" onClick={() => { msg.undo!(); setMsg(null); }}>
                <Undo2 size={14} aria-hidden /> Hoàn tác
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </Ctx.Provider>
  );
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

const ToastContext = createContext(null);

const VARIANT_STYLES = {
  success: {
    container: "bg-emerald-50 border-emerald-200 text-emerald-900",
    iconClass: "text-emerald-600",
    Icon: CheckCircle2,
  },
  error: {
    container: "bg-red-50 border-red-200 text-red-900",
    iconClass: "text-red-600",
    Icon: AlertCircle,
  },
  warning: {
    container: "bg-amber-50 border-amber-200 text-amber-900",
    iconClass: "text-amber-600",
    Icon: AlertTriangle,
  },
  info: {
    container: "bg-blue-50 border-blue-200 text-blue-900",
    iconClass: "text-blue-600",
    Icon: Info,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, options = {}) => {
      if (!message) return null;
      const { type = "info", duration = type === "error" ? 5500 : 3800 } =
        typeof options === "string" ? { type: options } : options;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          timersRef.current.delete(id);
          setToasts((prev) => prev.filter((item) => item.id !== id));
        }, duration);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    []
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const api = useMemo(
    () => ({
      showToast,
      dismiss,
      success: (msg, duration) => showToast(msg, { type: "success", duration }),
      error: (msg, duration) => showToast(msg, { type: "error", duration }),
      warning: (msg, duration) => showToast(msg, { type: "warning", duration }),
      info: (msg, duration) => showToast(msg, { type: "info", duration }),
    }),
    [showToast, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.type] || VARIANT_STYLES.info;
          const IconComponent = style.Icon;
          return (
            <div
              key={toast.id}
              role={toast.type === "error" ? "alert" : "status"}
              className={`pointer-events-auto border rounded-xl shadow-lg px-4 py-3 flex items-start gap-2.5 animate-[fadeIn_0.15s_ease] ${style.container}`}
            >
              <IconComponent
                size={18}
                className={`shrink-0 mt-0.5 ${style.iconClass}`}
              />
              <p className="text-xs sm:text-sm font-medium leading-snug flex-1 break-words">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="shrink-0 p-0.5 rounded-md opacity-60 hover:opacity-100 transition cursor-pointer"
                aria-label="Tutup notifikasi"
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast harus digunakan di dalam ToastProvider.");
  }
  return ctx;
}

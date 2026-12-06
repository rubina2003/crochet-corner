import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast-${toast.type}`}
          onClick={() => dismissToast(toast.id)}
        >
          <i
            className={
              toast.type === 'error'
                ? 'fas fa-exclamation-circle'
                : 'fas fa-check-circle'
            }
          />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}

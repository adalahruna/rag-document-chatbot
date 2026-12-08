export default function Toast({ id, message, type, onClose }) {
  const styles = {
    success: {
      bg: 'bg-green-500',
      icon: '✓',
      border: 'border-green-600'
    },
    error: {
      bg: 'bg-red-500',
      icon: '✕',
      border: 'border-red-600'
    },
    info: {
      bg: 'bg-blue-500',
      icon: 'ℹ',
      border: 'border-blue-600'
    }
  }

  const style = styles[type] || styles.info

  return (
    <div
      className={`${style.bg} ${style.border} border-l-4 text-white px-4 py-3 rounded shadow-lg flex items-center gap-3 animate-slideIn`}
      style={{
        animation: 'slideIn 0.3s ease-out'
      }}
    >
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(400px);
            opacity: 0;
          }
        }
      `}</style>
      <span className="text-lg font-bold">{style.icon}</span>
      <span className="text-sm font-medium flex-1">{message}</span>
      <button
        onClick={() => onClose(id)}
        className="text-white hover:opacity-70 transition ml-2"
        aria-label="Close notification"
      >
        ✕
      </button>
    </div>
  )
}

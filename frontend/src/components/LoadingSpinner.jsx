export default function LoadingSpinner({ size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <style>{`
        @keyframes spin-gradient {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .animate-spin-gradient {
          animation: spin-gradient 1s linear infinite;
        }
      `}</style>
      <div
        className={`${sizeClasses[size]} animate-spin-gradient rounded-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500`}
        style={{
          backgroundSize: '200% 200%'
        }}
      />
    </div>
  )
}

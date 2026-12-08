export default function SkeletonLoader({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      <style>{`
        @keyframes pulse-skeleton {
          0%, 100% {
            opacity: 0.6;
          }
          50% {
            opacity: 1;
          }
        }
        .animate-pulse-skeleton {
          animation: pulse-skeleton 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse-skeleton bg-gray-300 rounded h-4 w-full"
          style={{
            width: i === lines - 1 ? '70%' : '100%'
          }}
        />
      ))}
    </div>
  )
}

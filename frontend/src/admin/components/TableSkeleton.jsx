/** Loading placeholder for admin data tables. */
export default function TableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div className="divide-y divide-forest/10">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-5 px-5 py-4">
          <div className="h-12 w-16 shrink-0 animate-pulse bg-forest/5" />
          {Array.from({ length: columns }).map((__, colIndex) => (
            <div
              key={colIndex}
              className="h-3 flex-1 animate-pulse bg-forest/5"
              style={{ maxWidth: colIndex === 0 ? '30%' : '18%' }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

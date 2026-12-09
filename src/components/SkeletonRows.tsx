export function SkeletonRows({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <tbody>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className="h-[56px] border-t border-line">
          {Array.from({ length: cols }).map((_, c) => (
            <td key={c} className="px-6 py-2">
              <div className="h-3.5 animate-pulse rounded bg-app" style={{ width: c === 0 ? '70%' : '55%' }} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

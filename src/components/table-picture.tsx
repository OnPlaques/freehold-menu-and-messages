/** A table's photo, or a plan of the table with its seats when it has no photo yet. */
export function TablePicture({
  name,
  seats,
  photoUrl,
}: {
  name: string;
  seats: number;
  photoUrl: string | null;
}) {
  if (photoUrl) {
    return <img className="table-picture" src={photoUrl} alt={name} loading="lazy" />;
  }
  const top = Math.ceil(seats / 2);
  const bottom = seats - top;
  const width = top * 44 + 16;
  const viewWidth = Math.max(300, width + 40);
  const left = (viewWidth - width) / 2;
  const row = (count: number, y: number) =>
    Array.from({ length: count }, (_, i) => (
      <rect
        key={`${y}-${i}`}
        x={viewWidth / 2 - (count * 44) / 2 + i * 44 + 8}
        y={y}
        width="28"
        height="20"
        rx="8"
      />
    ));
  return (
    <svg
      className="table-picture table-plan"
      viewBox={`0 0 ${viewWidth} 160`}
      role="img"
      aria-label={`${name}, plan with ${seats} ${seats === 1 ? "seat" : "seats"}`}
    >
      <g className="table-plan-seats">
        {row(top, 26)}
        {row(bottom, 114)}
      </g>
      <rect className="table-plan-top" x={left} y="50" width={width} height="60" rx="16" />
    </svg>
  );
}

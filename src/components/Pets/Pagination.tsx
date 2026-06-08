interface Props { offset: number; limit: number; total?: number; onChange: (offset: number) => void }

export default function Pagination({ offset, limit, total, onChange }: Props) {
  const page = Math.floor(offset / limit) + 1;
  const prev = () => onChange(Math.max(0, offset - limit));
  const next = () => onChange(offset + limit);
  return (
    <div className="flex items-center justify-between mt-4">
      <button className="btn-secondary" onClick={prev} disabled={offset === 0}>Previous</button>
      <div className="text-sm text-gray-600">Page {page}{typeof total === 'number' ? ` / ~${Math.max(1, Math.ceil(total / limit))}` : ''}</div>
      <button className="btn-secondary" onClick={next}>Next</button>
    </div>
  );
}

export function StatusPill({ value }: { value: string }) {
  const normalized = value.toLowerCase();
  const tone =
    normalized.includes('delivered') || normalized.includes('healthy')
      ? 'bg-signal text-white'
      : normalized.includes('low') || normalized.includes('created') || normalized.includes('pending')
        ? 'bg-copper text-white'
        : normalized.includes('reject') || normalized.includes('cancel') || normalized.includes('exception')
          ? 'bg-red-700 text-white'
          : 'bg-ink text-paper';

  return <span className={`inline-flex px-2 py-1 text-xs font-bold uppercase ${tone}`}>{value.replaceAll('_', ' ')}</span>;
}


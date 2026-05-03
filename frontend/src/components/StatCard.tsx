export function StatCard({
  label,
  value,
  tone = 'dark'
}: {
  label: string;
  value: React.ReactNode;
  tone?: 'dark' | 'green' | 'copper';
}) {
  const classes = {
    dark: 'bg-ink text-paper',
    green: 'bg-signal text-paper',
    copper: 'bg-copper text-paper'
  };

  return (
    <div className={`${classes[tone]} p-5 shadow-panel`}>
      <div className="text-xs font-bold uppercase opacity-70">{label}</div>
      <div className="mt-3 text-3xl font-black">{value}</div>
    </div>
  );
}


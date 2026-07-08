export default function StatCard({ icon, label, value, sub, accent = 'leaf' }) {
  const border = { leaf: 'border-l-leaf', turmeric: 'border-l-turmeric', sky: 'border-l-sky' }[accent]
  return (
    <div className={`card ${border} border-l-[3px] flex flex-col gap-1`}>
      <div className="text-2xl">{icon}</div>
      <div className="eyebrow">{label}</div>
      <div className="font-display text-2xl font-semibold text-ink dark:text-white">{value}</div>
      {sub && <div className="text-xs text-ink/50 dark:text-paper/50">{sub}</div>}
    </div>
  )
}

/**
 * Reusable summary statistic card for the Dashboard view.
 * Owner: Feng Kaiduo
 * Props: { label, value, detail, tone } where tone is 'default' | 'accent' | 'success' | 'danger'.
 */
export function StatCard({ label, value, detail, tone = 'default' }) {
  return (
    <article className={`card stat-card stat-tone-${tone}`}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {detail && <p className="stat-detail">{detail}</p>}
    </article>
  );
}

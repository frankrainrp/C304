/**
 * Reusable summary statistic card for the Dashboard view.
 * Owner: Feng Kaiduo
 * Props: { label, value, detail, tone } where tone is 'default' | 'accent' | 'success' | 'danger'.
 */
export function StatCard({ label, value, detail, tone = 'default' }) {
  return (
    /* 通过模板字符串拼接 stat-tone-${tone} 控制卡片顶部语义色条 */
    <article className={`card stat-card stat-tone-${tone}`}>
      {/* 指标名称（例如 Total tasks / Completed） */}
      <p className="stat-label">{label}</p>
      {/* 指标大号数值 */}
      <p className="stat-value">{value}</p>
      {/* 若传入了补充说明 detail 才渲染底部小字，避免空标签占位 */}
      {detail && <p className="stat-detail">{detail}</p>}
    </article>
  );
}

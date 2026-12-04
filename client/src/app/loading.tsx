export default function Loading() {
  return <div className="section loading-collection" role="status" aria-live="polite"><span className="eyebrow">Historical Atlas</span><p>Opening the collection…</p><div className="loading-grid" aria-hidden="true">{[1, 2, 3].map(i => <div className="loading-card" key={i} />)}</div></div>;
}

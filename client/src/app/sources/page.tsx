import { getSources } from '@/lib/api';
import { plainText } from '@/lib/history';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sources', description: 'Bibliography and further reading from the Historical Atlas collection.' };
export default async function SourcesPage() {
  const sources = await getSources();
  return <section className="section explorer"><header className="explorer-heading"><span className="eyebrow">The reference library</span><h1>Sources &amp; Further Reading</h1><p>Explore the references catalogued in Historical Atlas.</p></header>{sources.length ? <div className="search-results">{sources.map(source => <article className="record-card" key={source._id}><div className="record-meta"><span className="record-kind">{source.type || 'Source'}</span><span>{source.year}</span></div><h2>{source.title}</h2><p className="record-context">{source.author}</p><p className="record-description">{plainText(source.description)}</p>{/^https?:\/\//i.test(source.url) && <a href={source.url} rel="noopener noreferrer" target="_blank" className="record-action">Read source (opens in a new tab) ↗</a>}</article>)}</div> : <div className="empty-card"><h2>The reference library is growing</h2><p>Published references will appear here.</p></div>}</section>;
}

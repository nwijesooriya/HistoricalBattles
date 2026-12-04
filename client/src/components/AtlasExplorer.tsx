'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { AtlasRecord, ExplorerData, RecordKind } from '@/lib/explorer';
import { formatYear, refId } from '@/lib/history';

const kinds: RecordKind[] = ['Kingdom', 'War', 'Battle', 'Commander', 'Region', 'Era'];
const copy = {
  timeline: ['Through the centuries', 'The Historical Timeline', 'Trace the rise of kingdoms and the conflicts that shaped them. Explore the collection in chronological order, from BCE to CE.'],
  map: ['History in place', 'The Map Room', 'Explore the connections between geography, civilizations, and conflict. Choose a region and period to begin.'],
  search: ['Explore the archive', 'Search Historical Atlas', 'Find kingdoms, conflicts, battles, commanders, regions, and historical eras in the collection.'],
};

function RecordCard({ record }: { record: AtlasRecord }) {
  const content = <><div className="record-meta"><span className={`record-kind kind-${record.kind.toLowerCase()}`}>{record.kind}</span>{record.date && <span>{record.date}</span>}</div><h2>{record.name}</h2>{record.context && <p className="record-context">{record.context}</p>}<p className="record-description">{record.description || 'Explore this entry in the historical collection.'}</p>{record.href && <span className="record-action">Explore {record.kind.toLowerCase()} <span aria-hidden="true">↗</span></span>}</>;
  return record.href ? <Link className="record-card" href={record.href}>{content}</Link> : <article className="record-card">{content}</article>;
}

export default function AtlasExplorer({ mode, data }: { mode: keyof typeof copy; data: ExplorerData }) {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('');
  const [era, setEra] = useState('');
  const [category, setCategory] = useState('');
  const [kingdoms, setKingdoms] = useState(true);
  const [wars, setWars] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [limit, setLimit] = useState(24);
  const reset = () => { setQuery(''); setRegion(''); setEra(''); setCategory(''); setKingdoms(true); setWars(true); setFrom(''); setTo(''); setLimit(24); };
  const availableEras = data.eras.filter(e => !region || e.regionIds.some(id => refId(id) === region));
  const invalidRange = from !== '' && to !== '' && Number(from) > Number(to);
  const filtered = data.records.filter(record => {
    if (region && record.regionId !== region || era && record.eraId !== era) return false;
    if (mode !== 'search' && (record.kind !== 'Kingdom' && record.kind !== 'War')) return false;
    if (mode !== 'search' && ((!kingdoms && record.kind === 'Kingdom') || (!wars && record.kind === 'War'))) return false;
    if (category && record.kind !== category) return false;
    if (query.trim() && !`${record.name} ${record.context} ${record.description}`.toLowerCase().includes(query.trim().toLowerCase())) return false;
    if (mode === 'timeline') {
      if (record.year === null || invalidRange) return false;
      if (from !== '' && (record.endYear ?? record.year) < Number(from)) return false;
      if (to !== '' && record.year > Number(to)) return false;
    }
    return true;
  });
  if (mode === 'timeline') filtered.sort((a, b) => (a.year ?? 0) - (b.year ?? 0) || a.name.localeCompare(b.name));
  const visible = filtered.slice(0, limit);
  const selectedRegion = data.regions.find(r => r._id === region);
  const undated = data.records.filter(r => (r.kind === 'Kingdom' || r.kind === 'War') && r.year === null).length;
  return <div className="explorer section">
    <header className="explorer-heading"><span className="eyebrow">{copy[mode][0]}</span><h1>{copy[mode][1]}</h1><p>{copy[mode][2]}</p></header>
    {data.unavailable.length > 0 && <div className="collection-notice" role="status"><strong>Some collections are temporarily unavailable.</strong><p>Could not load {data.unavailable.join(', ')}. Available entries are shown below.</p><button className="text-button" onClick={() => window.location.reload()}>Try again ↻</button></div>}
    <div className="explorer-controls">
      {mode === 'search' && <form className="archive-search" role="search" onSubmit={e => e.preventDefault()}><label htmlFor="archive-query">Search the collection</label><div><span aria-hidden="true">⌕</span><input id="archive-query" type="search" placeholder="A kingdom, a battle, a place in history…" value={query} onChange={e => { setQuery(e.target.value); setLimit(24); }} autoComplete="off" /><button type="submit">Search</button></div></form>}
      <div className="filter-row"><label>Region<select value={region} onChange={e => { setRegion(e.target.value); setEra(''); setLimit(24); }}><option value="">All regions</option>{data.regions.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}</select></label>
        <label>Historical era<select value={era} onChange={e => { setEra(e.target.value); setLimit(24); }}><option value="">All eras</option>{availableEras.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}</select></label>
        {mode === 'search' ? <label>Content type<select value={category} onChange={e => { setCategory(e.target.value); setLimit(24); }}><option value="">All content</option>{kinds.map(k => <option key={k}>{k}</option>)}</select></label> : <fieldset className="layer-controls"><legend>{mode === 'map' ? 'Historical layers' : 'Show entries'}</legend><label><input type="checkbox" checked={kingdoms} onChange={e => setKingdoms(e.target.checked)} /> Kingdoms</label><label><input type="checkbox" checked={wars} onChange={e => setWars(e.target.checked)} /> Wars</label></fieldset>}
        <button className="text-button reset-filters" onClick={reset}>Reset filters</button>
      </div>
      {mode === 'timeline' && <div className="date-controls"><label>From year<input type="number" placeholder="e.g. -500" value={from} onChange={e => setFrom(e.target.value)} /></label><span aria-hidden="true">—</span><label>To year<input type="number" placeholder="e.g. 1900" value={to} onChange={e => setTo(e.target.value)} /></label><p>Use negative years for BCE and positive years for CE. Entries overlapping the range are included.</p>{invalidRange && <p className="range-error" role="alert">The start year must be earlier than the end year.</p>}</div>}
    </div>
    {mode === 'map' ? <div className="map-layout"><section className="map-workspace" aria-label="Historical map preview"><div className="map-compass" aria-hidden="true">N<br />✧<br />S</div><div className="map-preview-content"><span className="eyebrow">Map preview</span><div className="map-medallion" aria-hidden="true">◎</div><h2>{selectedRegion?.name ?? 'The world, through time'}</h2><p>Historical boundaries and battle locations will appear here when geographic records are available.</p><span className="map-preview-badge">Geographic layers not yet available</span></div><div className="map-legend"><span><i className="legend-kingdom" /> Kingdoms &amp; civilizations{!kingdoms && ' · hidden'}</span><span><i className="legend-war" /> Wars &amp; conflicts{!wars && ' · hidden'}</span><small>Preview workspace · No historical boundaries are plotted</small></div></section><aside className="map-info"><span className="eyebrow">In the collection</span><h2>{selectedRegion ? selectedRegion.name : 'Explore a region'}</h2><p>{selectedRegion?.description ?? 'Select a region and era to discover its kingdoms and conflicts alongside this future map workspace.'}</p><p role="status">{filtered.length} related entries</p><div className="map-entry-list">{visible.length ? visible.map(r => <RecordCard key={r.id} record={r} />) : <p className="empty-card">No entries match these layers. Try another region or era.</p>}</div>{filtered.length > limit && <button className="atlas-button" onClick={() => setLimit(limit + 24)}>Show more entries</button>}</aside></div> : <>
      <div className="results-summary" role="status"><span>{filtered.length} {mode === 'timeline' ? 'dated entries' : 'results'}{query.trim() && <> for “{query.trim()}”</>}</span>{mode === 'timeline' && <small>{undated > 0 ? `${undated} entries without a sortable year remain available in Search.` : 'Chronological order · BCE → CE'}</small>}</div>
      {mode === 'timeline' && filtered.length > 0 && <div className="timeline-key" aria-hidden="true"><span>Kingdoms &amp; civilizations</span><span>Wars &amp; conflicts</span></div>}
      {visible.length ? <div className={mode === 'timeline' ? 'atlas-timeline' : 'search-results'}>{visible.map(record => mode === 'timeline' ? <div className={`timeline-event timeline-${record.kind.toLowerCase()}`} key={record.id}><span className="timeline-date">{formatYear(record.year)}</span><RecordCard record={record} /></div> : <RecordCard key={record.id} record={record} />)}</div> : <div className="explorer-empty"><span aria-hidden="true">✧</span><h2>{invalidRange ? 'Adjust the date range' : data.records.length ? 'No entries found' : 'The archive is waiting to be explored'}</h2><p>{data.unavailable.length ? 'The collection could not be fully loaded. Try again shortly.' : data.records.length ? 'Try a broader search or change the filters to explore more of the collection.' : 'Published historical entries will appear here as the collection grows.'}</p><button className="atlas-button" onClick={reset}>Clear search &amp; filters</button></div>}
      {filtered.length > limit && <button className="atlas-button load-more" onClick={() => setLimit(limit + 24)}>Show more entries ({filtered.length - limit} remaining)</button>}
    </>}
  </div>;
}

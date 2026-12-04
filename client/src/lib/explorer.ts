import { getRegions, getEras, getKingdoms, getWars, getBattles, getCommanders } from './api';
import { formatYear, parseYear, plainText, refId } from './history';
import type { Region, Era } from '@/types';

export type RecordKind = 'Kingdom' | 'War' | 'Battle' | 'Commander' | 'Region' | 'Era';
export interface AtlasRecord {
  id: string;
  name: string;
  kind: RecordKind;
  description: string;
  regionId: string;
  eraId: string;
  context: string;
  date: string;
  year: number | null;
  endYear: number | null;
  href?: string;
}
export interface ExplorerData {
  regions: Region[];
  eras: Era[];
  records: AtlasRecord[];
  unavailable: string[];
}

/** Public read APIs only. One unavailable collection must not hide the others. */
export async function loadExplorer(): Promise<ExplorerData> {
  const results = await Promise.allSettled([getRegions(), getEras(), getKingdoms(), getWars(), getBattles(), getCommanders()] as const);
  const [r, e, k, w, b, c] = results;
  const regions = r.status === 'fulfilled' ? r.value : [];
  const eras = e.status === 'fulfilled' ? e.value : [];
  const records: AtlasRecord[] = [];
  const route = (regionId: string, eraId: string) => {
    const region = regions.find(x => x._id === regionId);
    const era = eras.find(x => x._id === eraId);
    return region && era ? `/region/${region.slug}/${era.slug}` : undefined;
  };
  for (const [kind, result] of [['Kingdom', k], ['War', w], ['Battle', b]] as const) {
    if (result.status !== 'fulfilled') continue;
    for (const item of result.value) {
      const regionId = refId(item.regionId);
      const eraId = refId(item.eraId);
      const parent = route(regionId, eraId);
      const start = 'startYear' in item ? parseYear(item.startYear) : null;
      const end = 'endYear' in item ? parseYear(item.endYear) : null;
      records.push({ id: `${kind}-${item._id}`, name: item.name, kind, regionId, eraId,
        description: plainText(item.description),
        context: [regions.find(x => x._id === regionId)?.name, eras.find(x => x._id === eraId)?.name].filter(Boolean).join(' · '),
        date: 'date' in item ? item.date : `${formatYear(item.startYear)} – ${formatYear(item.endYear)}`,
        year: start, endYear: end,
        href: parent ? `${parent}/${kind.toLowerCase()}/${item.slug}` : undefined });
    }
  }
  if (c.status === 'fulfilled') for (const item of c.value) records.push({
    id: `Commander-${item._id}`, name: item.name, kind: 'Commander', regionId: '', eraId: '',
    description: plainText(item.description), context: item.nationality, date: `${formatYear(item.birthYear)} – ${formatYear(item.deathYear)}`,
    year: parseYear(item.birthYear), endYear: parseYear(item.deathYear),
  });
  for (const item of regions) records.push({ id: item._id, name: item.name, kind: 'Region', regionId: item._id, eraId: '', description: plainText(item.description), context: 'Geographical collection', date: '', year: null, endYear: null, href: `/region/${item.slug}` });
  for (const item of eras) {
    // Eras are shared between regions; expose every available regional collection.
    for (const region of regions.filter(region => item.regionIds.some(id => refId(id) === region._id))) {
      records.push({ id: `${item._id}-${region._id}`, name: item.name, kind: 'Era', regionId: region._id, eraId: item._id,
        description: plainText(item.description), context: region.name, date: `${formatYear(item.startYear)} – ${formatYear(item.endYear)}`,
        year: item.startYear, endYear: item.endYear, href: route(region._id, item._id) });
    }
  }
  return { regions, eras, records, unavailable: results.flatMap((result, i) => result.status === 'rejected' ? [['regions', 'eras', 'kingdoms', 'wars', 'battles', 'commanders'][i]] : []) };
}

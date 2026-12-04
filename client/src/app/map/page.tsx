import AtlasExplorer from '@/components/AtlasExplorer';
import { loadExplorer } from '@/lib/explorer';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Maps', description: 'Explore historical collections by geography and era.' };
export default async function MapPage() {
  return <AtlasExplorer mode="map" data={await loadExplorer()} />;
}

import AtlasExplorer from '@/components/AtlasExplorer';
import { loadExplorer } from '@/lib/explorer';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Search', description: 'Search kingdoms, wars, battles, commanders, regions, and eras.' };
export default async function SearchPage() {
  return <AtlasExplorer mode="search" data={await loadExplorer()} />;
}

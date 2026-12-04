import AtlasExplorer from '@/components/AtlasExplorer';
import { loadExplorer } from '@/lib/explorer';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Timeline', description: 'Explore kingdoms and conflicts across BCE and CE history.' };
export default async function TimelinePage() {
  return <AtlasExplorer mode="timeline" data={await loadExplorer()} />;
}

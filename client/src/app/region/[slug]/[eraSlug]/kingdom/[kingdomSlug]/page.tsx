import { notFound } from 'next/navigation';
import { getRegionBySlug, getEraBySlug, getKingdomsByEra } from '@/lib/api';
import { refId } from '@/lib/history';
import ItemDetailArticle from '@/components/ItemDetailArticle';

export const dynamic = 'force-dynamic';

interface KingdomDetailPageProps {
  params: Promise<{ slug: string; eraSlug: string; kingdomSlug: string }>;
}

export default async function KingdomDetailPage({ params }: KingdomDetailPageProps) {
  const { slug, eraSlug, kingdomSlug } = await params;

  const [region, era] = await Promise.all([
    getRegionBySlug(slug),
    getEraBySlug(eraSlug),
  ]);
  if (!region || !era) return notFound();

  const kingdoms = await getKingdomsByEra(era._id);
  const item = kingdoms.find((k) => k.slug === kingdomSlug && refId(k.regionId) === region._id);
  if (!item) return notFound();

  return <ItemDetailArticle region={region} era={era} type="kingdom" item={item} />;
}

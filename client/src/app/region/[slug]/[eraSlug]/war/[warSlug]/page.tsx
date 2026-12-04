import { notFound } from 'next/navigation';
import { getRegionBySlug, getEraBySlug, getWarsByEra } from '@/lib/api';
import { refId } from '@/lib/history';
import ItemDetailArticle from '@/components/ItemDetailArticle';

export const dynamic = 'force-dynamic';

interface WarDetailPageProps {
  params: Promise<{ slug: string; eraSlug: string; warSlug: string }>;
}

export default async function WarDetailPage({ params }: WarDetailPageProps) {
  const { slug, eraSlug, warSlug } = await params;

  const [region, era] = await Promise.all([
    getRegionBySlug(slug),
    getEraBySlug(eraSlug),
  ]);
  if (!region || !era) return notFound();

  const wars = await getWarsByEra(era._id);
  const item = wars.find((w) => w.slug === warSlug && refId(w.regionId) === region._id);
  if (!item) return notFound();

  return <ItemDetailArticle region={region} era={era} type="war" item={item} />;
}

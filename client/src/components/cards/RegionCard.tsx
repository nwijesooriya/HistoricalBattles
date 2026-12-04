import Link from 'next/link';
import Image from '@/components/AtlasImage';
import { Region } from '@/types';

const regionIcons: Record<string, string> = {
  europe: '🏰',
  asia: '🏯',
  africa: '🌍',
  'middle-east': '☪️',
  americas: '🗽',
  oceania: '🌊',
};

interface RegionCardProps {
  region: Region;
}

export default function RegionCard({ region }: RegionCardProps) {
  const icon = regionIcons[region.slug] || '🌐';
  const imageOpacity = region.imageOpacity ?? region.image?.opacity ?? 1;

  return (
    <Link href={`/region/${region.slug}`} className="region-card" id={`region-${region.slug}`}>
      {/* Background image */}
      {region.image?.url && (
        <Image
          src={region.image.url}
          alt={region.image.altText || `${region.name} historical landscape`}
          fill
          unoptimized
          sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 33vw"
          className="region-card-image"
          style={{
            objectFit: 'cover',
            opacity: imageOpacity,
          }}
        />
      )}

      {/* Gradient overlay for readability */}
      <div className="region-card-overlay" />

      {/* Content */}
      <div className="region-card-content">
        <span className="region-card-icon" aria-hidden="true">{icon}</span>
        <h2 className="region-card-title">{region.name}</h2>
        <p className="region-card-description">{region.description}</p>
        <div className="region-card-cta">
          <span>Explore Region</span>
          <svg
            className="region-card-arrow"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </div>
      </div>

      {/* Decorative border glow */}
      <div className="region-card-glow" />
    </Link>
  );
}

import Link from 'next/link';
import Image from '@/components/AtlasImage';
import { Era } from '@/types';
import { formatYear } from '@/lib/history';

interface EraCardProps {
  era: Era;
  regionSlug: string;
  kingdomCount?: number;
  warCount?: number;
}

/**
 * Formats a year number for display.
 * Negative years become "X BCE", positive become "X CE".
 */
export default function EraCard({ era, regionSlug, kingdomCount, warCount }: EraCardProps) {
  return (
    <Link
      href={`/region/${regionSlug}/${era.slug}`}
      className="era-card"
      id={`era-${era.slug}`}
    >
      {era.image?.url && <Image src={era.image.url} alt={era.image.altText || era.name} width={640} height={360} unoptimized className="era-card-image" sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 33vw" />}
      {/* Year range badge */}
      <div className="era-card-badge">
        {formatYear(era.startYear)} — {formatYear(era.endYear)}
      </div>

      {/* Content */}
      <div className="era-card-content">
        <h3 className="era-card-title">{era.name}</h3>
        <p className="era-card-description">{era.description}</p>

        {/* Stats placeholder — will be populated in Phase 2+ */}
        <div className="era-card-stats">
          <div className="era-card-stat">
            <span className="era-card-stat-icon">⚔️</span>
            <span className="era-card-stat-text">Battles</span>
          </div>
          <div className="era-card-stat">
            <span className="era-card-stat-icon">🏴</span>
            <span className="era-card-stat-text">{warCount ?? 'Explore'} Wars</span>
          </div>
          <div className="era-card-stat">
            <span className="era-card-stat-icon">👑</span>
            <span className="era-card-stat-text">{kingdomCount ?? 'Explore'} Kingdoms</span>
          </div>
        </div>
      </div>

      {/* Hover arrow */}
      <div className="era-card-arrow">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}

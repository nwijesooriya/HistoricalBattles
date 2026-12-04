import { getHomepageSettings, getRegions } from '@/lib/api';
import { createDefaultHomepageSettings } from '@/lib/homepage';
import RegionCard from '@/components/cards/RegionCard';
import { Metadata } from 'next';
import { HomepageSettings, Region } from '@/types';
import HomepageHero from '@/components/hero/HomepageHero';
// import HistoricalProcession from '@/components/hero/HistoricalProcession'; // Disabled - replaced with Lottie animation

export const metadata: Metadata = {
  title: 'Historical Atlas — Explore World War History',
  description:
    'Explore the battles, wars, campaigns, and commanders that shaped world history. Browse by region, era, and kingdom.',
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let regions: Region[] = [];
  let homepageSettings: HomepageSettings = createDefaultHomepageSettings();
  let error: string | null = null;

  const [regionsResult, settingsResult] = await Promise.allSettled([
    getRegions(),
    getHomepageSettings(),
  ]);

  if (regionsResult.status === 'fulfilled') {
    regions = regionsResult.value;
  } else {
    error = regionsResult.reason instanceof Error ? regionsResult.reason.message : 'Failed to load regions';
  }

  if (settingsResult.status === 'fulfilled') {
    homepageSettings = settingsResult.value;
  }

  return (
    <>
      <HomepageHero settings={homepageSettings} />

      {/* Regions Grid */}
      <section className="section" id="regions" aria-labelledby="regions-heading">
        <div className="section-header">
          <span className="eyebrow">The world in context</span>
          <h2 id="regions-heading" className="section-title">Choose a Region</h2>
          <p className="section-subtitle">
            Select a region to explore its military history through different eras
          </p>
        </div>

        {error ? (
          <div className="error-card">
            <h3>The regional collection is temporarily unavailable</h3>
            <p className="error-hint">Please try again shortly to continue exploring.</p>
            <form action="/#regions"><button className="text-button" type="submit">Try again</button></form>
          </div>
        ) : regions.length === 0 ? (
          <div className="empty-card"><h3>The collection is growing</h3><p>Regions will appear here when they are published.</p></div>
        ) : (
          <div className="regions-grid">
            {regions.map((region) => (
              <RegionCard key={region._id} region={region} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

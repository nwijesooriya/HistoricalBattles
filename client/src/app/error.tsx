'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="section explorer-empty" role="alert"><span className="eyebrow">Collection unavailable</span><h1>This page could not be opened</h1><p>Please try again to reconnect with the historical collection.</p><button className="atlas-button" onClick={reset}>Try again</button></div>;
}

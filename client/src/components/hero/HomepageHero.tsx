'use client';

import Link from 'next/link';
import { type CSSProperties, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { HomepageSettings, HomepageTextStyle } from '@/types';
import { mergeHomepageSettings } from '@/lib/homepage';

type ThemeMode = 'dark' | 'light';
type ViewportMode = 'desktop' | 'tablet' | 'mobile';

interface HomepageHeroProps {
  settings?: HomepageSettings | null;
  previewMode?: boolean;
  themeOverride?: ThemeMode;
  className?: string;
}

const getViewportMode = (width: number): ViewportMode => {
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
};

const rgba = (hex: string, opacity: number) => {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6) {
    return `rgba(0, 0, 0, ${opacity})`;
  }

  const value = Number.parseInt(normalized, 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
};

function contrastColor(color: string, theme: ThemeMode, fallback: string): string {
  const luminance = (hex: string) => {
    const channels = hex.match(/[a-f\d]{2}/gi)?.map(c => {
      const value = parseInt(c, 16) / 255;
      return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    });
    return channels ? channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722 : 0;
  };
  if (!/^#[a-f\d]{6}$/i.test(color)) return fallback;
  const fg = luminance(color);
  const bg = luminance(theme === 'dark' ? '#101413' : '#f7f6f1');
  return (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05) >= 4.5 ? color : fallback;
}

export default function HomepageHero({ settings, previewMode = false, themeOverride, className }: HomepageHeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failedVideo, setFailedVideo] = useState('');
  const [loadedVideo, setLoadedVideo] = useState('');
  const reducedMotion = useSyncExternalStore(
    callback => { const query = matchMedia('(prefers-reduced-motion: reduce)'); query.addEventListener('change', callback); return () => query.removeEventListener('change', callback); },
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => true
  );
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const mergedSettings = useMemo(() => mergeHomepageSettings(settings), [settings]);
  const mediaError = failedVideo === mergedSettings.heroVideo?.url;
  const responsiveSettings = mergedSettings.responsiveSettings[viewport];

  const theme = useSyncExternalStore<ThemeMode>(
    (onStoreChange) => {
      if (themeOverride) {
        return () => undefined;
      }

      const observer = new MutationObserver(onStoreChange);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      return () => observer.disconnect();
    },
    () => {
      if (themeOverride) {
        return themeOverride;
      }

      const nextTheme = document.documentElement.getAttribute('data-theme');
      return nextTheme === 'light' ? 'light' : 'dark';
    },
    () => themeOverride ?? 'dark'
  );
  const themeSettings = mergedSettings.themeSettings[theme];

  useEffect(() => {
    const updateViewport = () => setViewport(getViewportMode(window.innerWidth));
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !mergedSettings.heroVideo?.url) {
      return;
    }

    video.muted = mergedSettings.playbackSettings.muted;
    video.loop = mergedSettings.playbackSettings.loop;
    video.volume = mergedSettings.playbackSettings.volume;
    video.playbackRate = mergedSettings.playbackSettings.playbackRate;

    if (mergedSettings.playbackSettings.autoplay && !reducedMotion) {
      video.play().catch(() => undefined);
    }
    if (reducedMotion) video.pause();
  }, [mergedSettings, reducedMotion]);

  const objectPosition =
    mergedSettings.appearanceSettings.objectPosition === 'custom'
      ? `${mergedSettings.appearanceSettings.customObjectPositionX ?? 50}% ${mergedSettings.appearanceSettings.customObjectPositionY ?? 50}%`
      : mergedSettings.appearanceSettings.objectPosition;

  const videoStyle = {
    width: `${responsiveSettings.width}%`,
    height: ['contain', 'scale-down'].includes(mergedSettings.appearanceSettings.objectFit) ? 'auto' : `${responsiveSettings.height}%`,
    maxHeight: `${responsiveSettings.height}%`,
    transform: `translate(-50%, -50%) translate(${mergedSettings.appearanceSettings.positionX + responsiveSettings.positionX}px, ${mergedSettings.appearanceSettings.positionY + responsiveSettings.positionY}px) scale(${mergedSettings.appearanceSettings.scale * responsiveSettings.scale}) rotate(${mergedSettings.appearanceSettings.rotation}deg)`,
    borderRadius: `${mergedSettings.appearanceSettings.borderRadius}px`,
    objectFit: mergedSettings.appearanceSettings.objectFit === 'fill' ? 'cover' : mergedSettings.appearanceSettings.objectFit,
    objectPosition,
    opacity: mergedSettings.appearanceSettings.opacity * themeSettings.opacity,
    filter: [
      `brightness(${mergedSettings.appearanceSettings.brightness * themeSettings.brightness})`,
      `contrast(${mergedSettings.appearanceSettings.contrast})`,
      `saturate(${mergedSettings.appearanceSettings.saturation})`,
      `blur(${mergedSettings.appearanceSettings.blur}px)`,
      `grayscale(${mergedSettings.appearanceSettings.grayscale})`,
      `sepia(${mergedSettings.appearanceSettings.sepia})`,
      `hue-rotate(${mergedSettings.appearanceSettings.hueRotation}deg)`,
    ].join(' '),
  } as CSSProperties;

  const overlayStyle =
    mergedSettings.overlaySettings.type === 'none'
      ? { background: 'transparent' }
      : mergedSettings.overlaySettings.type === 'solid'
        ? {
            backgroundColor: rgba(mergedSettings.overlaySettings.color, mergedSettings.overlaySettings.opacity),
          }
        : {
            background: `linear-gradient(${mergedSettings.overlaySettings.gradientDirection}, ${rgba(mergedSettings.overlaySettings.color, mergedSettings.overlaySettings.opacity)}, transparent 72%)`,
          };

  const responsiveOverlay = rgba(responsiveSettings.overlayColor, responsiveSettings.overlayOpacity);
  const themeOverlay = rgba(themeSettings.overlayColor, themeSettings.overlayOpacity);
  const headingStyle = mergedSettings.heroText.headingStyle;
  const subtitleStyle = mergedSettings.heroText.subtitleStyle;
  const primaryButtonStyle = mergedSettings.heroText.primaryButtonStyle;
  const secondaryButtonStyle = mergedSettings.heroText.secondaryButtonStyle;
  const panelStyle = mergedSettings.contentPanelSettings.enabled
    ? {
        background: `color-mix(in srgb, var(--color-bg) ${Math.round(mergedSettings.contentPanelSettings.backgroundOpacity * 100)}%, transparent)`,
      }
    : {
        background: 'transparent',
        borderColor: 'transparent',
        boxShadow: 'none',
        backdropFilter: 'none',
      } as CSSProperties;

  const buildRichTextStyle = (style: HomepageTextStyle): CSSProperties => ({
    color: contrastColor(style.color, theme, style === headingStyle ? 'var(--color-text)' : 'var(--color-text-secondary)'),
    fontWeight: style.bold ? 700 : 400,
    fontStyle: style.italic ? 'italic' : 'normal',
    textDecorationLine: style.underline ? 'underline' : 'none',
  });

  return (
    <section className={[className ?? 'hero', 'atlas-hero'].join(' ')}>


      <div className="hero-content">
        <div className="hero-panel" style={panelStyle}>
          <div className="hero-copy">
            <div className="hero-pill">{previewMode ? 'Homepage Preview' : 'Historical Atlas'}</div>
            <h1 className="hero-title" style={buildRichTextStyle(headingStyle)}>
              {mergedSettings.heroText.heading}
            </h1>
            <p className="hero-subtitle" style={buildRichTextStyle(subtitleStyle)}>
              {mergedSettings.heroText.subtitle}
            </p>

            <div className="hero-actions">
              <Link
                href={mergedSettings.heroText.primaryButton.href}
                className="hero-button hero-button-primary"
                style={{
                  backgroundColor: primaryButtonStyle.backgroundColor,
                  color: primaryButtonStyle.textColor,
                  borderColor: primaryButtonStyle.borderColor,
                }}
              >
                {mergedSettings.heroText.primaryButton.label}
              </Link>
              <Link
                href={mergedSettings.heroText.secondaryButton.href}
                className="hero-button hero-button-secondary"
                style={{
                  backgroundColor: secondaryButtonStyle.backgroundColor,
                  color: secondaryButtonStyle.textColor,
                  borderColor: secondaryButtonStyle.borderColor,
                }}
              >
                {mergedSettings.heroText.secondaryButton.label}
              </Link>
            </div>
            <div className="hero-stats">
              {mergedSettings.statistics.map((stat, index) => (
                <div key={`${stat.label}-${index}`} className="hero-stat">
                  <span className="hero-stat-number">{stat.value}</span>
                  <span className="hero-stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <aside className="hero-aside">
            <div className="hero-media" data-loaded={loadedVideo === mergedSettings.heroVideo?.url}>
      <div className="hero-bg" aria-hidden="true">
        {mergedSettings.heroVideo?.url && !mergedSettings.removeHeroVideo ? (
          <video
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setFailedVideo(mergedSettings.heroVideo?.url ?? '')}
            onLoadedData={() => setLoadedVideo(mergedSettings.heroVideo?.url ?? '')}
            ref={videoRef}
            key={mergedSettings.heroVideo.url}
            className="hero-video"
            src={mergedSettings.heroVideo.url}
            autoPlay={mergedSettings.playbackSettings.autoplay && !reducedMotion}
            loop={mergedSettings.playbackSettings.loop}
            muted={mergedSettings.playbackSettings.muted}
            playsInline
            preload="metadata"
            style={videoStyle}
          />
        ) : (
          <div className="hero-video hero-video-fallback" />
        )}
        <div className="hero-video-overlay" style={overlayStyle} />
        <div className="hero-video-overlay hero-video-theme-overlay" style={{ backgroundColor: themeOverlay }} />
        <div className="hero-video-overlay hero-video-responsive-overlay" style={{ backgroundColor: responsiveOverlay }} />
      </div>
              {mergedSettings.heroVideo?.url && !mergedSettings.removeHeroVideo && !mediaError && <button className="hero-playback" onClick={() => { const video = videoRef.current; if (!video) return; if (video.paused) void video.play().catch(() => setFailedVideo(mergedSettings.heroVideo?.url ?? '')); else video.pause(); }} aria-label={playing ? 'Pause hero video' : 'Play hero video'}>{playing ? 'Pause motion' : 'Play motion'}</button>}
              {mediaError && <p className="hero-media-status" role="status">The historical film is temporarily unavailable.</p>}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

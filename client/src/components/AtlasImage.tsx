'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

/** Leave the styled surface visible when a CMS asset cannot be reached. */
export default function AtlasImage(props: ImageProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  if (failedSource === String(props.src)) return null;
  return <Image {...props} alt={props.alt} onError={() => setFailedSource(String(props.src))} />;
}

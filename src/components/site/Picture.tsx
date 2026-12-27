import React from 'react';
import path from 'path';
import Image from 'next/image';
import sharp from 'sharp';

/** A picture uploaded in the CMS. Its size is read from the file, so the page never jumps. */
export async function Picture({ file, alt, caption, sizes }: { file: string | null; alt: string; caption: string; sizes?: string }) {
  if (!file) return null;
  const { width, height } = await sharp(path.join(process.cwd(), 'public', file)).metadata();
  return (
    <figure className="figure shot">
      <Image src={file} alt={alt} width={width} height={height} sizes={sizes ?? '(min-width: 1000px) 720px, 100vw'} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

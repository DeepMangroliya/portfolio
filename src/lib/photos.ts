// Resolves photo file names from src/data/about.ts to optimised Astro images.
// A name with no matching file in src/assets/photos/ resolves to undefined
// (with a build warning), so pages can skip it instead of showing a broken frame.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.{jpg,jpeg,png,webp}', { eager: true });

export function photo(file: string): ImageMetadata | undefined {
  const hit = Object.entries(files).find(([path]) => path.endsWith(`/${file}`));
  if (!hit) console.warn(`[photos] ${file} not found in src/assets/photos/, skipping`);
  return hit?.[1].default;
}

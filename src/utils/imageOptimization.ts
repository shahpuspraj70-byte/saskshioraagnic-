/**
 * Image Delivery & Responsive srcset Optimization Utility
 * Upgrades legacy /assets/aistudio/*.png URLs (including persisted localStorage state)
 * to high-efficiency WebP and provides 400w / 800w responsive srcSet descriptors.
 */

const AISTUDIO_IMAGE_BASES = new Set([
  'Gemini_Generated_Image_agjg47agjg47agjg_bd9ac941',
  'Gemini_Generated_Image_ht8tonht8tonht8t_f5b6207e',
  'Gemini_Generated_Image_sg1g5csg1g5csg1g_f4bcdb4d',
  'pomelli_photoshoot_image_1_1_1031_43a9a173',
  'pomelli_photoshoot_image_1_1_1031__1__903629fe',
  'pomelli_photoshoot_image_1_1_1031__2__26439bd2',
  'pomelli_photoshoot_image_1_1_1031__3__28a03b9f',
  'pomelli_photoshoot_image_1_1_1031__4__1c41b158',
  'pomelli_photoshoot_image_1_1_1031__5__5f803341',
  'pomelli_photoshoot_image_1_1_1031__6__813bd85d',
]);

export function upgradeToWebpUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  const match = trimmed.match(/^\/assets\/aistudio\/([A-Za-z0-9_]+)\.(png|webp)(\?.*)?$/);
  if (!match) return trimmed;
  const [, baseName, , query] = match;
  if (AISTUDIO_IMAGE_BASES.has(baseName)) {
    return `/assets/aistudio/${baseName}.webp${query || ''}`;
  }
  return trimmed;
}

export function getResponsiveSrcSet(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  const cleanUrl = upgradeToWebpUrl(url).split('?')[0];
  const match = cleanUrl.match(
    /^\/assets\/aistudio\/([A-Za-z0-9_]+?)(?:-(?:320w|400w|480w|640w|800w))?\.webp$/
  );
  if (!match) return undefined;
  const baseName = match[1];
  if (!AISTUDIO_IMAGE_BASES.has(baseName)) return undefined;
  return [
    `/assets/aistudio/${baseName}-320w.webp 320w`,
    `/assets/aistudio/${baseName}-400w.webp 400w`,
    `/assets/aistudio/${baseName}-480w.webp 480w`,
    `/assets/aistudio/${baseName}-640w.webp 640w`,
    `/assets/aistudio/${baseName}-800w.webp 800w`,
  ].join(', ');
}

export function getThumbnailWebpUrl(url: string | undefined | null): string {
  if (!url) return '';
  const cleanUrl = upgradeToWebpUrl(url).split('?')[0];
  const match = cleanUrl.match(
    /^\/assets\/aistudio\/([A-Za-z0-9_]+?)(?:-(?:320w|400w|480w|640w|800w))?\.webp$/
  );
  if (!match) return upgradeToWebpUrl(url);
  const baseName = match[1];
  if (!AISTUDIO_IMAGE_BASES.has(baseName)) return upgradeToWebpUrl(url);
  return `/assets/aistudio/${baseName}-400w.webp`;
}

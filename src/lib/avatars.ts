import { supabase } from './supabase';

/**
 * Preset avatar definitions using DiceBear's free HTTP API.
 * Each preset generates a unique, fun avatar from a seed.
 * No upload or storage needed — just a URL.
 */

export interface PresetAvatar {
  id: string;
  label: string;
  style: string;
  // Build the URL for a given seed (usually the user's ID or name)
  buildUrl: (seed: string) => string;
}

const diceBearBase = 'https://api.dicebear.com/7.x';

export const PRESET_AVATARS: PresetAvatar[] = [
  {
    id: 'adventurer',
    label: 'Adventurer',
    style: 'adventurer',
    buildUrl: (seed) => `${diceBearBase}/adventurer/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'fun-emoji',
    label: 'Fun Emoji',
    style: 'fun-emoji',
    buildUrl: (seed) => `${diceBearBase}/fun-emoji/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'bottts',
    label: 'Robot',
    style: 'bottts',
    buildUrl: (seed) => `${diceBearBase}/bottts/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'lorelei',
    label: 'Lorelei',
    style: 'lorelei',
    buildUrl: (seed) => `${diceBearBase}/lorelei/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'thumbs',
    label: 'Thumbs Up',
    style: 'thumbs',
    buildUrl: (seed) => `${diceBearBase}/thumbs/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'avataaars',
    label: 'Avataaars',
    style: 'avataaars',
    buildUrl: (seed) => `${diceBearBase}/avataaars/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'micah',
    label: 'Micah',
    style: 'micah',
    buildUrl: (seed) => `${diceBearBase}/micah/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'personas',
    label: 'Personas',
    style: 'personas',
    buildUrl: (seed) => `${diceBearBase}/personas/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'open-peeps',
    label: 'Open Peeps',
    style: 'open-peeps',
    buildUrl: (seed) => `${diceBearBase}/open-peeps/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'notionists',
    label: 'Notionists',
    style: 'notionists',
    buildUrl: (seed) => `${diceBearBase}/notionists/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'big-smile',
    label: 'Big Smile',
    style: 'big-smile',
    buildUrl: (seed) => `${diceBearBase}/big-smile/svg?seed=${encodeURIComponent(seed)}`,
  },
  {
    id: 'croodles',
    label: 'Croodles',
    style: 'croodles',
    buildUrl: (seed) => `${diceBearBase}/croodles/svg?seed=${encodeURIComponent(seed)}`,
  },
];

export const DEFAULT_AVATAR_PRESET = PRESET_AVATARS[0];

/**
 * Builds a preset avatar URL for a given style + seed.
 */
export function buildPresetAvatarUrl(styleId: string, seed: string): string {
  const preset = PRESET_AVATARS.find((p) => p.id === styleId);
  if (preset) return preset.buildUrl(seed);
  return DEFAULT_AVATAR_PRESET.buildUrl(seed);
}

/**
 * Checks if an avatar URL is a DiceBear preset (vs a custom upload).
 */
export function isPresetAvatar(url: string): boolean {
  return url.includes('api.dicebear.com');
}

/**
 * Extracts the style ID from a DiceBear URL.
 */
export function getPresetStyleFromUrl(url: string): string | null {
  const match = url.match(/dicebear\.com\/7\.x\/([^/]+)\//);
  return match ? match[1] : null;
}

export const AVATAR_MAX_SIZE = 2 * 1024 * 1024; // 2 MB
export const AVATAR_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const AVATAR_MAX_DIMENSION = 256; // avatars don't need to be huge

/**
 * Compresses and resizes an image for use as an avatar.
 */
export async function compressAvatarImage(file: File): Promise<File> {
  const img = await loadImage(file);
  let { width, height } = img;

  // Resize to square crop, centered
  const size = Math.min(width, height, AVATAR_MAX_DIMENSION);
  const cropX = (width - size) / 2;
  const cropY = (height - size) / 2;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;

  ctx.drawImage(img, cropX, cropY, size, size, 0, 0, size, size);

  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b ?? file), 'image/jpeg', 0.9);
  });

  return new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    img.src = url;
  });
}

/**
 * Uploads a custom avatar to the avatars storage bucket.
 * Returns the public URL, or null on failure.
 */
export async function uploadAvatarImage(
  file: File,
  userId: string
): Promise<string | null> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const storagePath = `${userId}/avatar-${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from('avatars')
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type,
    });

  if (error) {
    console.error('[avatars] Upload failed:', error.message);
    return null;
  }

  const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(storagePath);
  return urlData.publicUrl;
}

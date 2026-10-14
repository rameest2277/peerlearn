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
  buildUrl: (seed: string) => string;
}

const diceBearBase = 'https://api.dicebear.com/7.x';

export const PRESET_AVATARS: PresetAvatar[] = [
  { id: 'adventurer', label: 'Adventurer', style: 'adventurer', buildUrl: (seed) => `${diceBearBase}/adventurer/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'fun-emoji', label: 'Fun Emoji', style: 'fun-emoji', buildUrl: (seed) => `${diceBearBase}/fun-emoji/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'bottts', label: 'Robot', style: 'bottts', buildUrl: (seed) => `${diceBearBase}/bottts/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'lorelei', label: 'Lorelei', style: 'lorelei', buildUrl: (seed) => `${diceBearBase}/lorelei/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'thumbs', label: 'Thumbs', style: 'thumbs', buildUrl: (seed) => `${diceBearBase}/thumbs/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'avataaars', label: 'Avataaars', style: 'avataaars', buildUrl: (seed) => `${diceBearBase}/avataaars/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'micah', label: 'Micah', style: 'micah', buildUrl: (seed) => `${diceBearBase}/micah/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'personas', label: 'Personas', style: 'personas', buildUrl: (seed) => `${diceBearBase}/personas/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'open-peeps', label: 'Open Peeps', style: 'open-peeps', buildUrl: (seed) => `${diceBearBase}/open-peeps/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'notionists', label: 'Notionists', style: 'notionists', buildUrl: (seed) => `${diceBearBase}/notionists/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'big-smile', label: 'Big Smile', style: 'big-smile', buildUrl: (seed) => `${diceBearBase}/big-smile/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'croodles', label: 'Croodles', style: 'croodles', buildUrl: (seed) => `${diceBearBase}/croodles/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'identicon', label: 'Identicon', style: 'identicon', buildUrl: (seed) => `${diceBearBase}/identicon/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'initials', label: 'Initials', style: 'initials', buildUrl: (seed) => `${diceBearBase}/initials/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'shapes', label: 'Shapes', style: 'shapes', buildUrl: (seed) => `${diceBearBase}/shapes/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'rings', label: 'Rings', style: 'rings', buildUrl: (seed) => `${diceBearBase}/rings/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'bottts-neutral', label: 'Neutral Bot', style: 'bottts-neutral', buildUrl: (seed) => `${diceBearBase}/bottts-neutral/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'pixel-art', label: 'Pixel Art', style: 'pixel-art', buildUrl: (seed) => `${diceBearBase}/pixel-art/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'miniavs', label: 'Miniavs', style: 'miniavs', buildUrl: (seed) => `${diceBearBase}/miniavs/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'dylan', label: 'Dylan', style: 'dylan', buildUrl: (seed) => `${diceBearBase}/dylan/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'glass', label: 'Glass', style: 'glass', buildUrl: (seed) => `${diceBearBase}/glass/svg?seed=${encodeURIComponent(seed)}` },
  { id: 'icons', label: 'Icons', style: 'icons', buildUrl: (seed) => `${diceBearBase}/icons/svg?seed=${encodeURIComponent(seed)}` },
];

export const DEFAULT_AVATAR_PRESET = PRESET_AVATARS[0];

/**
 * Emoji avatar definitions — colorful emoji-style avatars.
 * These are rendered as large emoji text in a styled circle.
 */
export interface EmojiAvatar {
  id: string;
  emoji: string;
  label: string;
  bgClass: string;
}

export const EMOJI_AVATARS: EmojiAvatar[] = [
  { id: 'em-grad', emoji: '🎓', label: 'Graduate', bgClass: 'bg-emerald-100' },
  { id: 'em-books', emoji: '📚', label: 'Books', bgClass: 'bg-sky-100' },
  { id: 'em-rocket', emoji: '🚀', label: 'Rocket', bgClass: 'bg-orange-100' },
  { id: 'em-bulb', emoji: '💡', label: 'Idea', bgClass: 'bg-yellow-100' },
  { id: 'em-fire', emoji: '🔥', label: 'Fire', bgClass: 'bg-red-100' },
  { id: 'em-star', emoji: '⭐', label: 'Star', bgClass: 'bg-amber-100' },
  { id: 'em-leaf', emoji: '🌿', label: 'Leaf', bgClass: 'bg-green-100' },
  { id: 'em-brain', emoji: '🧠', label: 'Brain', bgClass: 'bg-purple-100' },
  { id: 'em-atom', emoji: '⚛️', label: 'Atom', bgClass: 'bg-indigo-100' },
  { id: 'em-rocket2', emoji: '🛸', label: 'UFO', bgClass: 'bg-violet-100' },
  { id: 'em-eyes', emoji: '👀', label: 'Eyes', bgClass: 'bg-teal-100' },
  { id: 'em-tada', emoji: '🎉', label: 'Party', bgClass: 'bg-pink-100' },
  { id: 'em-coffee', emoji: '☕', label: 'Coffee', bgClass: 'bg-stone-100' },
  { id: 'em-lightning', emoji: '⚡', label: 'Lightning', bgClass: 'bg-yellow-100' },
  { id: 'em-globe', emoji: '🌍', label: 'Globe', bgClass: 'bg-cyan-100' },
  { id: 'em-art', emoji: '🎨', label: 'Art', bgClass: 'bg-rose-100' },
  { id: 'em-music', emoji: '🎵', label: 'Music', bgClass: 'bg-fuchsia-100' },
  { id: 'em-trophy', emoji: '🏆', label: 'Trophy', bgClass: 'bg-lime-100' },
  { id: 'em-penguin', emoji: '🐧', label: 'Penguin', bgClass: 'bg-slate-100' },
  { id: 'em-unicorn', emoji: '🦄', label: 'Unicorn', bgClass: 'bg-violet-100' },
  { id: 'em-dragon', emoji: '🐲', label: 'Dragon', bgClass: 'bg-green-100' },
  { id: 'em-ghost', emoji: '👻', label: 'Ghost', bgClass: 'bg-indigo-100' },
  { id: 'em-robot', emoji: '🤖', label: 'Robot', bgClass: 'bg-gray-100' },
  { id: 'em-cat', emoji: '🐱', label: 'Cat', bgClass: 'bg-orange-100' },
];

/**
 * Builds the "stored" representation of an emoji avatar.
 * We store emoji avatars as a special URL: emoji://{id}
 * The component converts this back to the emoji for display.
 */
export function buildEmojiAvatarId(emojiId: string): string {
  return `emoji://${emojiId}`;
}

/**
 * Checks if an avatar value is an emoji avatar.
 */
export function isEmojiAvatar(url: string): boolean {
  return url.startsWith('emoji://');
}

/**
 * Gets the emoji avatar definition from a stored URL.
 */
export function getEmojiAvatarFromUrl(url: string): EmojiAvatar | null {
  if (!isEmojiAvatar(url)) return null;
  const id = url.replace('emoji://', '');
  return EMOJI_AVATARS.find((e) => e.id === id) ?? null;
}

/**
 * Checks if an avatar URL is a DiceBear preset (vs a custom upload or emoji).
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

/**
 * Determines the "type" of avatar from a URL string.
 */
export type AvatarType = 'preset' | 'emoji' | 'upload' | 'none';
export function getAvatarType(url: string | null | undefined): AvatarType {
  if (!url) return 'none';
  if (isEmojiAvatar(url)) return 'emoji';
  if (isPresetAvatar(url)) return 'preset';
  return 'upload';
}

export const AVATAR_MAX_SIZE = 2 * 1024 * 1024;
export const AVATAR_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const AVATAR_MAX_DIMENSION = 256;

export async function compressAvatarImage(file: File): Promise<File> {
  const img = await loadImage(file);
  let { width, height } = img;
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
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Failed to load image')); };
    img.src = url;
  });
}

export async function uploadAvatarImage(file: File, userId: string): Promise<string | null> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const storagePath = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from('avatars')
    .upload(storagePath, file, { cacheControl: '3600', upsert: true, contentType: file.type });
  if (error) {
    console.error('[avatars] Upload failed:', error.message);
    return null;
  }
  const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(storagePath);
  return urlData.publicUrl;
}

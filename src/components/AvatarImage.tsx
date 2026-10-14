import { isEmojiAvatar, getEmojiAvatarFromUrl } from '@/lib/avatars';

interface AvatarImageProps {
  src: string | null | undefined;
  fallbackSeed: string;
  alt: string;
  className?: string;
}

/**
 * Renders an avatar that might be:
 * - A DiceBear illustrated avatar (URL)
 * - An emoji avatar (emoji://id format)
 * - A custom uploaded photo (storage URL)
 * - null/undefined → falls back to DiceBear adventurer
 */
export default function AvatarImage({ src, fallbackSeed, alt, className }: AvatarImageProps) {
  const emojiAv = src && isEmojiAvatar(src) ? getEmojiAvatarFromUrl(src) : null;

  if (emojiAv) {
    return (
      <div className={`${className} flex items-center justify-center ${emojiAv.bgClass}`}>
        <span className="text-2xl leading-none">{emojiAv.emoji}</span>
      </div>
    );
  }

  const url = src || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(fallbackSeed)}`;
  return (
    <img
      src={url}
      alt={alt}
      className={`${className} object-cover bg-gray-50`}
      onError={(e) => {
        (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(fallbackSeed)}`;
      }}
    />
  );
}

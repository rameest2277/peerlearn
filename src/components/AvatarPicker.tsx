import { useState, useRef } from 'react';
import { Upload, Check, Camera, Sparkles, AlertCircle, Smile, Palette, Image as ImageIcon } from 'lucide-react';
import {
  PRESET_AVATARS,
  EMOJI_AVATARS,
  AVATAR_ACCEPTED_TYPES,
  AVATAR_MAX_SIZE,
  compressAvatarImage,
  uploadAvatarImage,
  isPresetAvatar,
  getPresetStyleFromUrl,
  isEmojiAvatar,
  getEmojiAvatarFromUrl,
  buildEmojiAvatarId,
  getAvatarType,
  type AvatarType,
} from '@/lib/avatars';

interface AvatarPickerProps {
  currentAvatar: string | null;
  userId: string;
  seed: string;
  onAvatarChange: (avatarUrl: string) => void;
}

type Tab = AvatarType extends infer T ? 'presets' | 'emoji' | 'upload' : never;

export default function AvatarPicker({
  currentAvatar,
  userId,
  seed,
  onAvatarChange,
}: AvatarPickerProps) {
  const [tab, setTab] = useState<Tab>(() => {
    const t = getAvatarType(currentAvatar);
    if (t === 'emoji') return 'emoji';
    if (t === 'upload') return 'upload';
    return 'presets';
  });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(() => {
    if (currentAvatar && isPresetAvatar(currentAvatar)) return getPresetStyleFromUrl(currentAvatar);
    return null;
  });
  const [activeEmoji, setActiveEmoji] = useState<string | null>(() => {
    if (currentAvatar && isEmojiAvatar(currentAvatar)) {
      const e = getEmojiAvatarFromUrl(currentAvatar);
      return e?.id ?? null;
    }
    return null;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectPreset = (presetId: string) => {
    const preset = PRESET_AVATARS.find((p) => p.id === presetId);
    if (!preset) return;
    setError(null);
    setActivePreset(presetId);
    setActiveEmoji(null);
    onAvatarChange(preset.buildUrl(seed));
  };

  const selectEmoji = (emojiId: string) => {
    setError(null);
    setActiveEmoji(emojiId);
    setActivePreset(null);
    onAvatarChange(buildEmojiAvatarId(emojiId));
  };

  const handleFile = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!AVATAR_ACCEPTED_TYPES.includes(file.type)) {
      setError('Only JPG, PNG, and WebP images are allowed');
      return;
    }
    if (file.size > AVATAR_MAX_SIZE) {
      setError('Image must be 2 MB or smaller');
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const compressed = await compressAvatarImage(file);
      const url = await uploadAvatarImage(compressed, userId);
      if (url) {
        setActivePreset(null);
        setActiveEmoji(null);
        onAvatarChange(url);
      } else {
        setError('Failed to upload image. Please try again.');
      }
    } catch {
      setError('Failed to process image. Please try a different file.');
    } finally {
      setUploading(false);
    }
  };

  const renderAvatarPreview = (url: string | null, size: string) => {
    const emojiAv = url && isEmojiAvatar(url) ? getEmojiAvatarFromUrl(url) : null;
    if (emojiAv) {
      return (
        <div className={`${size} rounded-2xl flex items-center justify-center border-2 border-gray-200 shadow-sm ${emojiAv.bgClass}`}>
          <span className="text-4xl leading-none">{emojiAv.emoji}</span>
        </div>
      );
    }
    return (
      <img
        src={url ?? PRESET_AVATARS[0].buildUrl(seed)}
        alt="Your avatar"
        className={`${size} rounded-2xl object-cover border-2 border-gray-200 shadow-sm bg-gray-50`}
      />
    );
  };

  const tabs: { id: Tab; label: string; icon: typeof Palette }[] = [
    { id: 'presets', label: 'Illustrated', icon: Palette },
    { id: 'emoji', label: 'Emoji', icon: Smile },
    { id: 'upload', label: 'Upload', icon: ImageIcon },
  ];

  return (
    <div className="space-y-4">
      {/* Current avatar preview */}
      <div className="flex items-center gap-4">
        <div className="relative">
          {renderAvatarPreview(currentAvatar, 'h-20 w-20')}
          <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white shadow">
            <Camera size={13} />
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">Profile Avatar</p>
          <p className="text-xs text-gray-500">Pick a style, an emoji, or upload your own photo</p>
        </div>
      </div>

      {/* Tab selector */}
      <div className="flex gap-1.5 rounded-xl bg-gray-100 p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setTab(id); setError(null); }}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
              tab === id
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'presets' && (
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles size={14} className="text-emerald-600" />
            <p className="text-xs font-medium text-gray-600">22 illustrated avatars — tap to pick</p>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-8 gap-2.5 max-h-48 overflow-y-auto pr-1">
            {PRESET_AVATARS.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => selectPreset(preset.id)}
                  className={`relative rounded-xl overflow-hidden border-2 transition-all ${
                    isActive
                      ? 'border-emerald-500 ring-2 ring-emerald-200 scale-105'
                      : 'border-gray-100 hover:border-emerald-300 hover:scale-105'
                  }`}
                  title={preset.label}
                >
                  <img
                    src={preset.buildUrl(seed)}
                    alt={preset.label}
                    className="h-11 w-11 object-cover bg-gray-50"
                  />
                  {isActive && (
                    <div className="absolute inset-0 flex items-center justify-center bg-emerald-500/20">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <Check size={12} />
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'emoji' && (
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Smile size={14} className="text-emerald-600" />
            <p className="text-xs font-medium text-gray-600">24 fun emoji avatars — tap to pick</p>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-8 gap-2.5 max-h-48 overflow-y-auto pr-1">
            {EMOJI_AVATARS.map((em) => {
              const isActive = activeEmoji === em.id;
              return (
                <button
                  key={em.id}
                  onClick={() => selectEmoji(em.id)}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-xl border-2 transition-all ${
                    isActive
                      ? 'border-emerald-500 ring-2 ring-emerald-200 scale-110'
                      : `border-transparent ${em.bgClass} hover:border-emerald-300 hover:scale-105`
                  }`}
                  title={em.label}
                >
                  <span className="text-2xl leading-none">{em.emoji}</span>
                  {isActive && (
                    <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow">
                      <Check size={11} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'upload' && (
        <div>
          <p className="text-xs font-medium text-gray-600 mb-2">Upload your own photo</p>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-gray-300 px-4 py-6 text-sm font-medium text-gray-600 hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors disabled:opacity-60"
          >
            {uploading ? (
              <>Processing…</>
            ) : (
              <>
                <Upload size={16} /> Choose a photo (JPG, PNG, WebP — max 2 MB)
              </>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept={AVATAR_ACCEPTED_TYPES.join(',')}
            className="hidden"
            onChange={(e) => handleFile(e.target.files)}
          />
          <p className="mt-2 text-xs text-gray-400">
            Your photo is automatically cropped to a square and compressed before upload.
          </p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

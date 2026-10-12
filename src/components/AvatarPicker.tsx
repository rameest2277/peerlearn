import { useState, useRef } from 'react';
import { Upload, Check, Camera, Sparkles, AlertCircle } from 'lucide-react';
import {
  PRESET_AVATARS,
  AVATAR_ACCEPTED_TYPES,
  AVATAR_MAX_SIZE,
  compressAvatarImage,
  uploadAvatarImage,
  isPresetAvatar,
  getPresetStyleFromUrl,
} from '@/lib/avatars';

interface AvatarPickerProps {
  currentAvatar: string | null;
  userId: string;
  seed: string;
  onAvatarChange: (avatarUrl: string) => void;
}

export default function AvatarPicker({
  currentAvatar,
  userId,
  seed,
  onAvatarChange,
}: AvatarPickerProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(() => {
    if (currentAvatar && isPresetAvatar(currentAvatar)) {
      return getPresetStyleFromUrl(currentAvatar);
    }
    return null;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectPreset = (presetId: string) => {
    const preset = PRESET_AVATARS.find((p) => p.id === presetId);
    if (!preset) return;
    setError(null);
    setActivePreset(presetId);
    onAvatarChange(preset.buildUrl(seed));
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

  return (
    <div className="space-y-4">
      {/* Current avatar preview */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <img
            src={currentAvatar ?? PRESET_AVATARS[0].buildUrl(seed)}
            alt="Your avatar"
            className="h-20 w-20 rounded-2xl object-cover border-2 border-gray-200 shadow-sm"
          />
          <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white shadow">
            <Camera size={13} />
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">Profile Avatar</p>
          <p className="text-xs text-gray-500">Pick a fun avatar or upload your own photo</p>
        </div>
      </div>

      {/* Preset avatars grid */}
      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <Sparkles size={14} className="text-emerald-600" />
          <p className="text-xs font-medium text-gray-600">Preset avatars</p>
        </div>
        <div className="grid grid-cols-6 gap-2.5">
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

      {/* Upload custom photo */}
      <div>
        <p className="text-xs font-medium text-gray-600 mb-2">Upload your own photo</p>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-gray-300 px-4 py-3 text-sm font-medium text-gray-600 hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors disabled:opacity-60"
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
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

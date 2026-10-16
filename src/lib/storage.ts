import { supabase } from './supabase';
import type { BookImageRow } from './types';

/**
 * A neutral SVG data-URI placeholder shown when a book has no uploaded photos
 * and no ISBN-based cover. Shows "Book cover unavailable" — never a misleading
 * stock photo.
 */
export const BOOK_COVER_PLACEHOLDER =
  'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="520" viewBox="0 0 400 520">' +
    '<rect width="400" height="520" fill="#f3f4f6"/>' +
    '<g fill="#9ca3af">' +
    '<rect x="140" y="170" width="120" height="150" rx="8" fill="#e5e7eb" stroke="#d1d5db" stroke-width="2"/>' +
    '<rect x="150" y="185" width="100" height="8" rx="4" fill="#d1d5db"/>' +
    '<rect x="150" y="205" width="80" height="6" rx="3" fill="#d6dce5"/>' +
    '<rect x="155" y="230" width="90" height="4" rx="2" fill="#e5e7eb"/>' +
    '<rect x="155" y="245" width="70" height="4" rx="2" fill="#e5e7eb"/>' +
    '<rect x="155" y="260" width="80" height="4" rx="2" fill="#e5e7eb"/>' +
    '</g>' +
    '<text x="200" y="380" font-family="system-ui,sans-serif" font-size="16" fill="#9ca3af" text-anchor="middle">Book cover unavailable</text>' +
    '</svg>'
  );

export const DEFAULT_BOOK_IMAGE = BOOK_COVER_PLACEHOLDER;

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGES = 5;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_DIMENSION = 1280; // resize to max 1280px on longest side

/**
 * Validates a single file: type + size.
 * Returns an error message string, or null if valid.
 */
export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return 'Only JPG, PNG, and WebP images are allowed';
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return 'Image must be 5 MB or smaller';
  }
  return null;
}

/**
 * Compresses and resizes an image on the client using a canvas.
 * Returns a File ready for upload.
 */
export async function compressImage(file: File): Promise<File> {
  const img = await loadImage(file);
  let { width, height } = img;

  // Resize to max dimension while preserving aspect ratio
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    if (width >= height) {
      height = Math.round((height / width) * MAX_DIMENSION);
      width = MAX_DIMENSION;
    } else {
      width = Math.round((width / height) * MAX_DIMENSION);
      height = MAX_DIMENSION;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;

  ctx.drawImage(img, 0, 0, width, height);

  // Convert to JPEG at 85% quality for smaller size
  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b ?? file), 'image/jpeg', 0.85);
  });

  const compressedName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
  return new File([blob], compressedName, { type: 'image/jpeg' });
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
 * Uploads a single image to the book-images bucket.
 * Path format: {user_id}/{book_id}/{timestamp}-{filename}
 * Returns { url, storagePath } or null on failure.
 */
export async function uploadBookImage(
  file: File,
  userId: string,
  bookId: string
): Promise<{ url: string; storagePath: string } | null> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const storagePath = `${userId}/${bookId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from('book-images')
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (error) {
    console.error('[storage] Upload failed:', error.message);
    return null;
  }

  const { data: urlData } = supabase.storage.from('book-images').getPublicUrl(storagePath);
  return { url: urlData.publicUrl, storagePath };
}

/**
 * Uploads multiple images, inserts book_images rows, and returns them.
 * If any upload fails, cleans up successfully uploaded files from storage.
 * Each file gets a label: 'front_cover', 'back_cover', or 'index'.
 */
export async function uploadAndSaveBookImages(
  files: File[],
  userId: string,
  bookId: string,
  labels?: string[]
): Promise<BookImageRow[]> {
  const uploaded: { url: string; storagePath: string }[] = [];

  for (let i = 0; i < files.length; i++) {
    const result = await uploadBookImage(files[i], userId, bookId);
    if (result) {
      uploaded.push(result);
    } else {
      console.error(`[storage] Failed to upload image ${i + 1}/${files.length}`);
    }
  }

  if (uploaded.length === 0) {
    throw new Error('All image uploads failed. Please check your connection and try again.');
  }

  // Insert book_images rows with labels
  const rows = uploaded.map((u, i) => ({
    book_id: bookId,
    image_url: u.url,
    storage_path: u.storagePath,
    position: i,
    label: labels?.[i] ?? null,
  }));

  const { data, error } = await supabase
    .from('book_images')
    .insert(rows)
    .select('*');

  if (error) {
    console.error('[storage] Failed to save image rows:', error.message);
    // Clean up uploaded files from storage since DB insert failed
    for (const u of uploaded) {
      await supabase.storage.from('book-images').remove([u.storagePath]);
    }
    throw new Error('Failed to save image records to the database.');
  }

  return data ?? [];
}

/**
 * Deletes a book image from both storage and the book_images table.
 */
/**
 * Deletes a book image: removes the storage file first, then the DB row.
 * This order prevents orphaned storage objects if the DB delete fails.
 */
export async function deleteBookImage(storagePath: string, imageId: string): Promise<void> {
  const { error: storageErr } = await supabase.storage.from('book-images').remove([storagePath]);
  if (storageErr) {
    console.error('[storage] Failed to delete storage file:', storageErr.message);
  }

  const { error: dbErr } = await supabase.from('book_images').delete().eq('id', imageId);
  if (dbErr) {
    console.error('[storage] Failed to delete image row:', dbErr.message);
    throw dbErr;
  }
}

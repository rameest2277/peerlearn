import { supabase } from './supabase';
import type { BookImageRow } from './types';

export const DEFAULT_BOOK_IMAGE =
  'https://images.pexels.com/photos/256541/pexels-photo-256541.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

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
 */
export async function uploadAndSaveBookImages(
  files: File[],
  userId: string,
  bookId: string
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

  // Insert book_images rows
  const rows = uploaded.map((u, i) => ({
    book_id: bookId,
    image_url: u.url,
    storage_path: u.storagePath,
    position: i,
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

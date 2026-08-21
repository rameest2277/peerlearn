import { supabase } from './supabase';

export const DEFAULT_BOOK_IMAGE =
  'https://images.pexels.com/photos/256541/pexels-photo-256541.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export async function uploadBookImage(file: File): Promise<string | null> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const ext = file.name.split('.').pop() ?? 'jpg';
  const fileName = `${userData.user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from('book-images')
    .upload(fileName, file, { cacheControl: '3600', upsert: false });

  if (error) {
    console.error('Failed to upload image:', error.message);
    return null;
  }

  const { data: urlData } = supabase.storage.from('book-images').getPublicUrl(fileName);
  return urlData.publicUrl;
}

export async function uploadBookImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    const url = await uploadBookImage(file);
    if (url) urls.push(url);
  }
  return urls;
}

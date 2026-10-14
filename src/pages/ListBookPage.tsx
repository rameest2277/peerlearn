import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, X, CheckCircle2, ImagePlus, BookOpen, AlertCircle } from 'lucide-react';
import StarRating from '@/components/StarRating';
import { useAuth } from '@/lib/auth';
import { insertBook, deleteBook, triggerMatchNotify } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import {
  compressImage,
  validateImageFile,
  uploadAndSaveBookImages,
  MAX_IMAGES,
  MAX_IMAGE_SIZE,
  ACCEPTED_TYPES,
} from '@/lib/storage';

interface PhotoEntry {
  file: File;
  preview: string;
}

export default function ListBookPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    courseCode: '',
    author: '',
    subject: '',
    edition: '',
    isbn: '',
    price: '',
    condition: 4,
    description: '',
    isFree: false,
  });
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [isbnPreview, setIsbnPreview] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (key: keyof typeof form, value: string | number | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleIsbnChange = (value: string) => {
    update('isbn', value);
    const trimmed = value.trim();
    if (trimmed.length >= 10) {
      setIsbnPreview(`https://covers.openlibrary.org/b/isbn/${trimmed}-L.jpg`);
    } else {
      setIsbnPreview(null);
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const next = [...photos];
    for (const file of Array.from(files)) {
      if (next.length >= MAX_IMAGES) break;
      const validationError = validateImageFile(file);
      if (validationError) {
        setErrors((e) => ({ ...e, photos: validationError }));
        continue;
      }
      next.push({ file, preview: URL.createObjectURL(file) });
    }
    setPhotos(next);
    setErrors((e) => ({ ...e, photos: '' }));
  };

  const removePhoto = (idx: number) =>
    setPhotos((p) => p.filter((_, i) => i !== idx));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.courseCode.trim()) e.courseCode = 'Course code is required';
    if (!form.author.trim()) e.author = 'Author is required';
    if (!form.isFree && (!form.price.trim() || Number(form.price) <= 0)) e.price = 'Enter a valid price';
    if (photos.length < 1 && !form.isbn.trim()) e.photos = 'Add at least 1 photo or enter an ISBN for auto-cover';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmitting(true);
    setErrors({});

    let createdBookId: string | null = null;

    try {
      // 1. Create the book row first (no images yet)
      const book = await insertBook({
        title: form.title.trim(),
        author: form.author.trim(),
        subject: form.subject.trim() || 'General',
        course_code: form.courseCode.trim(),
        edition: form.edition.trim() || undefined,
        isbn: form.isbn.trim() || undefined,
        condition: form.condition,
        price: form.isFree ? 0 : Number(form.price),
        is_free: form.isFree,
        description: form.description.trim() || undefined,
        distance_km: Math.round(Math.random() * 15 * 10) / 10,
      });

      if (!book) throw new Error('Failed to create book listing.');
      createdBookId = book.id;

      // 2. Compress all images client-side
      const compressedFiles: File[] = [];
      for (const photo of photos) {
        try {
          const compressed = await compressImage(photo.file);
          compressedFiles.push(compressed);
        } catch {
          compressedFiles.push(photo.file);
        }
      }

      // 3. Upload to storage + insert book_images rows (if user uploaded photos)
      if (compressedFiles.length > 0) {
        await uploadAndSaveBookImages(compressedFiles, user.id, book.id);
      } else if (form.isbn.trim()) {
        // No user photos but ISBN provided — set the ISBN cover as the image
        const coverUrl = `https://covers.openlibrary.org/b/isbn/${form.isbn.trim()}-L.jpg`;
        const { error: imgErr } = await supabase
          .from('books')
          .update({ images: [coverUrl] })
          .eq('id', book.id);
        if (imgErr) {
          console.error('[ListBook] Failed to set ISBN cover:', imgErr.message);
        }
      }

      // 4. Trigger AI match notification for wanted books
      triggerMatchNotify(book.id).catch(() => {});

      setSubmitted(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to list book.';
      setErrors({ submit: msg });

      // Rollback: delete the book if it was created but image upload failed
      if (createdBookId) {
        try {
          await deleteBook(createdBookId);
        } catch {
          // Best-effort cleanup
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 size={36} className="text-emerald-600" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-gray-900">Your book is listed!</h1>
        <p className="mt-2 text-gray-500">
          "{form.title}" is now live on PeerLearn. Buyers near you can find it and message you.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700"
          >
            View dashboard
          </button>
          <button
            onClick={() => {
              setSubmitted(false);
              setForm({ title: '', courseCode: '', author: '', subject: '', edition: '', isbn: '', price: '', condition: 4, description: '', isFree: false });
              setPhotos([]);
            }}
            className="rounded-xl bg-gray-100 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-200"
          >
            List another
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <BookOpen size={40} className="mx-auto text-emerald-500" />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Sign in to list a book</h1>
        <p className="mt-2 text-gray-500">You need an account to list textbooks on PeerLearn.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/login" className="rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700">Sign in</Link>
          <Link to="/signup" className="rounded-xl bg-gray-100 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-200">Sign up</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900">List a book</h1>
      <p className="mt-1 text-gray-500">Fill in the details and upload up to 5 clear photos.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="rounded-2xl bg-white border border-gray-200 p-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-700">Book title</label>
            <input
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="e.g. Introduction to Algorithms"
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
            />
            {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Course code</label>
              <input
                value={form.courseCode}
                onChange={(e) => update('courseCode', e.target.value)}
                placeholder="e.g. CS301"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
              />
              {errors.courseCode && <p className="mt-1 text-xs text-red-500">{errors.courseCode}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Subject</label>
              <input
                value={form.subject}
                onChange={(e) => update('subject', e.target.value)}
                placeholder="e.g. Computer Science"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Author</label>
            <input
              value={form.author}
              onChange={(e) => update('author', e.target.value)}
              placeholder="e.g. Cormen"
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
            />
            {errors.author && <p className="mt-1 text-xs text-red-500">{errors.author}</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Edition (optional)</label>
              <input
                value={form.edition}
                onChange={(e) => update('edition', e.target.value)}
                placeholder="e.g. 3rd Edition"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">ISBN (optional)</label>
              <input
                value={form.isbn}
                onChange={(e) => handleIsbnChange(e.target.value)}
                placeholder="e.g. 9780262033848"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
              />
              {isbnPreview && (
                <div className="mt-2 flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3">
                  <img
                    src={isbnPreview}
                    alt="Book cover preview"
                    onError={() => setIsbnPreview(null)}
                    className="h-16 w-12 rounded object-cover shadow-sm"
                  />
                  <div>
                    <p className="text-xs font-medium text-emerald-700">Real cover found</p>
                    <p className="text-xs text-gray-500">If you skip uploading photos, this cover will be used automatically.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Price (₹)</label>
              <input
                type="number"
                min={1}
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
                placeholder="e.g. 450"
                disabled={form.isFree}
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400 disabled:bg-gray-100 disabled:text-gray-400"
              />
              {errors.price && <p className="mt-1 text-xs text-red-500">{errors.price}</p>}
              <label className="mt-2 flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFree}
                  onChange={(e) => update('isFree', e.target.checked)}
                  className="accent-emerald-600"
                />
                <span className="text-sm text-gray-600">Free / Donation</span>
              </label>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Condition</label>
              <div className="mt-2 flex items-center gap-3">
                <StarRating value={form.condition} size={24} />
                <select
                  value={form.condition}
                  onChange={(e) => update('condition', Number(e.target.value))}
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-emerald-400"
                >
                  <option value={5}>Like New</option>
                  <option value={4}>Very Good</option>
                  <option value={3}>Good</option>
                  <option value={2}>Fair</option>
                  <option value={1}>Poor</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              rows={3}
              placeholder="Mention edition, markings, bundle offers, etc."
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400 resize-none"
            />
          </div>
        </div>

        {/* Photos */}
        <div className="rounded-2xl bg-white border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Upload photos</label>
            <span className="text-xs text-gray-400">{photos.length}/{MAX_IMAGES} added</span>
          </div>
          <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-3">
            {Array.from({ length: MAX_IMAGES }).map((_, slot) => {
              const photo = photos[slot];
              return (
                <div key={slot} className="relative aspect-square">
                  {photo ? (
                    <>
                      <img src={photo.preview} alt={`upload ${slot}`} className="h-full w-full rounded-xl object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto(slot)}
                        className="absolute top-1 right-1 rounded-full bg-white/90 p-1 shadow hover:bg-white"
                      >
                        <X size={14} className="text-gray-700" />
                      </button>
                    </>
                  ) : (
                    <label className="flex h-full w-full cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-gray-300 hover:border-emerald-400 hover:bg-emerald-50/50 transition-colors">
                      <input
                        type="file"
                        accept={ACCEPTED_TYPES.join(',')}
                        className="hidden"
                        onChange={(e) => handleFiles(e.target.files)}
                      />
                      {slot === 0 && photos.length === 0 ? (
                        <div className="text-center text-gray-400">
                          <ImagePlus size={24} className="mx-auto" />
                          <span className="mt-1 block text-xs">Add photo</span>
                        </div>
                      ) : (
                        <Upload size={20} className="text-gray-400" />
                      )}
                    </label>
                  )}
                </div>
              );
            })}
          </div>
          {errors.photos && <p className="mt-2 text-xs text-red-500">{errors.photos}</p>}
          <p className="mt-2 text-xs text-gray-400">
            JPG, PNG, or WebP. Max {Math.round(MAX_IMAGE_SIZE / 1024 / 1024)} MB per image. Images are automatically compressed.
            {form.isbn.trim() && ' Or skip photos and use the ISBN auto-cover.'}
          </p>
        </div>

        {errors.submit && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-3 text-sm text-red-600">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{errors.submit}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-emerald-600 px-5 py-3.5 font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-60"
        >
          {submitting ? 'Publishing…' : 'Publish listing'}
        </button>
      </form>
    </div>
  );
}

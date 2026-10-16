import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, X, CheckCircle2, BookOpen, AlertCircle, BookOpenCheck, BookCopy, ListOrdered } from 'lucide-react';
import StarRating from '@/components/StarRating';
import { useAuth } from '@/lib/auth';
import { insertBook, deleteBook, triggerMatchNotify } from '@/lib/db';
import {
  compressImage,
  validateImageFile,
  uploadAndSaveBookImages,
  MAX_IMAGE_SIZE,
  ACCEPTED_TYPES,
} from '@/lib/storage';

type PhotoSlot = 'front' | 'back' | 'index';

interface PhotoEntry {
  file: File;
  preview: string;
}

const PHOTO_FIELDS: { key: PhotoSlot; label: string; icon: typeof BookOpenCheck; hint: string }[] = [
  { key: 'front', label: 'Front Cover Photo', icon: BookOpenCheck, hint: 'A clear photo of the book\'s front cover' },
  { key: 'back', label: 'Back Cover Photo', icon: BookCopy, hint: 'A clear photo of the book\'s back cover' },
  { key: 'index', label: 'Book Index / Table of Contents', icon: ListOrdered, hint: 'A photo of the index or table of contents page' },
];

const PHOTO_LABELS: Record<PhotoSlot, string> = {
  front: 'front_cover',
  back: 'back_cover',
  index: 'index',
};

const PHOTO_ORDER: PhotoSlot[] = ['front', 'back', 'index'];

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
  const [photos, setPhotos] = useState<Record<PhotoSlot, PhotoEntry | null>>({
    front: null,
    back: null,
    index: null,
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (key: keyof typeof form, value: string | number | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleFileForSlot = (slot: PhotoSlot, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const validationError = validateImageFile(file);
    if (validationError) {
      setErrors((e) => ({ ...e, [slot]: validationError }));
      return;
    }
    const preview = URL.createObjectURL(file);
    setPhotos((p) => ({ ...p, [slot]: { file, preview } }));
    setErrors((e) => ({ ...e, [slot]: '' }));
  };

  const removePhoto = (slot: PhotoSlot) => {
    setPhotos((p) => ({ ...p, [slot]: null }));
  };

  const allPhotosReady = photos.front && photos.back && photos.index;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.courseCode.trim()) e.courseCode = 'Course code is required';
    if (!form.author.trim()) e.author = 'Author is required';
    if (!form.isFree && (!form.price.trim() || Number(form.price) <= 0)) e.price = 'Enter a valid price';
    if (!photos.front) e.front = 'Please upload the front cover photo.';
    if (!photos.back) e.back = 'Please upload the back cover photo.';
    if (!photos.index) e.index = 'Please upload the book index photo.';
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

      // 2. Compress all three images
      const orderedPhotos: { slot: PhotoSlot; file: File }[] = [];
      for (const slot of PHOTO_ORDER) {
        const p = photos[slot];
        if (p) {
          try {
            const compressed = await compressImage(p.file);
            orderedPhotos.push({ slot, file: compressed });
          } catch {
            orderedPhotos.push({ slot, file: p.file });
          }
        }
      }

      if (orderedPhotos.length !== 3) {
        throw new Error('All three photos are required. Please upload front cover, back cover, and index photos.');
      }

      // 3. Upload to storage + insert book_images rows with labels
      const files = orderedPhotos.map((p) => p.file);
      const labels = orderedPhotos.map((p) => PHOTO_LABELS[p.slot]);
      await uploadAndSaveBookImages(files, user.id, book.id, labels);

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
              setPhotos({ front: null, back: null, index: null });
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
      <p className="mt-1 text-gray-500">Fill in the details and upload the three required photos.</p>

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
                onChange={(e) => update('isbn', e.target.value)}
                placeholder="e.g. 9780262033848"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
              />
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

        {/* Three mandatory photo uploads */}
        <div className="rounded-2xl bg-white border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <label className="text-sm font-semibold text-gray-900">Required photos</label>
            <span className="text-xs text-gray-400">
              {allPhotosReady ? 'All 3 photos uploaded' : `${PHOTO_ORDER.filter((s) => photos[s]).length} of 3 uploaded`}
            </span>
          </div>

          <div className="space-y-4">
            {PHOTO_FIELDS.map(({ key, label, icon: Icon, hint }) => {
              const photo = photos[key];
              const err = errors[key];
              return (
                <div key={key}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={18} className="text-emerald-600" />
                    <label className="text-sm font-medium text-gray-700">{label} <span className="text-red-500">*</span></label>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{hint}</p>
                  <div className="flex items-start gap-4">
                    {photo ? (
                      <div className="relative h-32 w-24 shrink-0">
                        <img src={photo.preview} alt={label} className="h-full w-full rounded-xl object-cover border border-gray-200" />
                        <button
                          type="button"
                          onClick={() => removePhoto(key)}
                          className="absolute -top-2 -right-2 rounded-full bg-white p-1 shadow-md hover:bg-gray-50"
                        >
                          <X size={14} className="text-gray-700" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex h-32 w-24 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-gray-300 hover:border-emerald-400 hover:bg-emerald-50/50 transition-colors">
                        <input
                          type="file"
                          accept={ACCEPTED_TYPES.join(',')}
                          className="hidden"
                          onChange={(e) => handleFileForSlot(key, e.target.files)}
                        />
                        <Upload size={22} className="text-gray-400" />
                      </label>
                    )}
                    <div className="flex-1 pt-1">
                      {photo ? (
                        <p className="text-xs text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 size={14} /> Uploaded — click the X to replace
                        </p>
                      ) : (
                        <p className="text-xs text-gray-400">Click the upload area to select a photo</p>
                      )}
                      {err && <p className="mt-1 text-xs text-red-500">{err}</p>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-gray-400">
            JPG, PNG, or WebP. Max {Math.round(MAX_IMAGE_SIZE / 1024 / 1024)} MB per image. Images are automatically compressed.
            All three photos are required to publish a listing.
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
          disabled={submitting || !allPhotosReady}
          className="w-full rounded-xl bg-emerald-600 px-5 py-3.5 font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Publishing…' : !allPhotosReady ? 'Upload all 3 photos to publish' : 'Publish listing'}
        </button>
      </form>
    </div>
  );
}

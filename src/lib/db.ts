import { supabase } from './supabase';
import type {
  ProfileRow,
  BookRow,
  BookImageRow,
  BookWithSeller,
  TransactionWithDetails,
  ReviewWithBuyer,
  BookRequestRow,
  MatchNotificationRow,
  NotificationWithBook,
  UserContactInfoRow,
} from './types';

// ---------- Books ----------

const BOOKS_PAGE_SIZE = 24;

export async function fetchBooks(page = 0): Promise<BookWithSeller[]> {
  const { data: books, error } = await supabase
    .from('books')
    .select('*')
    .order('created_at', { ascending: false })
    .range(page * BOOKS_PAGE_SIZE, (page + 1) * BOOKS_PAGE_SIZE - 1);
  if (error) {
    console.error('[db] fetchBooks error:', error.message);
    throw error;
  }
  if (!books || books.length === 0) return [];

  const ownerIds = Array.from(
    new Set(books.flatMap((b) => [b.current_owner_id, b.original_owner_id]))
  );
  const { data: sellers, error: sellerErr } = await supabase
    .from('profiles')
    .select('*')
    .in('id', ownerIds);
  if (sellerErr) {
    console.error('[db] fetchBooks seller fetch error:', sellerErr.message);
  }

  const sellerMap = new Map<string, ProfileRow>();
  (sellers ?? []).forEach((s) => sellerMap.set(s.id, s));

  const bookIds = books.map((b) => b.id);
  const { data: imageRows, error: imgErr } = await supabase
    .from('book_images')
    .select('*')
    .in('book_id', bookIds)
    .order('position', { ascending: true });
  if (imgErr) {
    console.error('[db] fetchBooks images fetch error:', imgErr.message);
  }

  const imagesByBook = new Map<string, BookImageRow[]>();
  (imageRows ?? []).forEach((img) => {
    const arr = imagesByBook.get(img.book_id) ?? [];
    arr.push(img);
    imagesByBook.set(img.book_id, arr);
  });

  return books.map((b) => ({
    ...b,
    seller: sellerMap.get(b.current_owner_id) ?? null,
    book_images: imagesByBook.get(b.id) ?? [],
  }));
}

export async function fetchBookById(id: string): Promise<BookWithSeller | null> {
  const { data, error } = await supabase.from('books').select('*').eq('id', id).maybeSingle();
  if (error) {
    console.error('[db] fetchBookById error:', error.message);
    throw error;
  }
  if (!data) return null;

  const [sellerResult, imagesResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', data.current_owner_id).maybeSingle(),
    supabase.from('book_images').select('*').eq('book_id', id).order('position', { ascending: true }),
  ]);

  if (imagesResult.error) {
    console.error('[db] fetchBookById images error:', imagesResult.error.message);
  }

  return {
    ...data,
    seller: (sellerResult.data as ProfileRow) ?? null,
    book_images: (imagesResult.data as BookImageRow[]) ?? [],
  };
}

export async function fetchBooksBySeller(sellerId: string): Promise<BookWithSeller[]> {
  const { data: books, error } = await supabase
    .from('books')
    .select('*')
    .eq('current_owner_id', sellerId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('[db] fetchBooksBySeller error:', error.message);
    throw error;
  }
  if (!books || books.length === 0) return [];

  const bookIds = books.map((b) => b.id);
  const { data: imageRows, error: imgErr } = await supabase
    .from('book_images')
    .select('*')
    .in('book_id', bookIds)
    .order('position', { ascending: true });
  if (imgErr) {
    console.error('[db] fetchBooksBySeller images error:', imgErr.message);
  }

  const imagesByBook = new Map<string, BookImageRow[]>();
  (imageRows ?? []).forEach((img) => {
    const arr = imagesByBook.get(img.book_id) ?? [];
    arr.push(img);
    imagesByBook.set(img.book_id, arr);
  });

  return books.map((b) => ({
    ...b,
    seller: null,
    book_images: imagesByBook.get(b.id) ?? [],
  }));
}

export async function fetchBooksByOriginalOwner(ownerId: string): Promise<BookWithSeller[]> {
  const { data: books, error } = await supabase
    .from('books')
    .select('*')
    .eq('original_owner_id', ownerId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('[db] fetchBooksByOriginalOwner error:', error.message);
    throw error;
  }
  if (!books || books.length === 0) return [];

  const bookIds = books.map((b) => b.id);
  const { data: imageRows, error: imgErr } = await supabase
    .from('book_images')
    .select('*')
    .in('book_id', bookIds)
    .order('position', { ascending: true });
  if (imgErr) {
    console.error('[db] fetchBooksByOriginalOwner images error:', imgErr.message);
  }

  const imagesByBook = new Map<string, BookImageRow[]>();
  (imageRows ?? []).forEach((img) => {
    const arr = imagesByBook.get(img.book_id) ?? [];
    arr.push(img);
    imagesByBook.set(img.book_id, arr);
  });

  return books.map((b) => ({
    ...b,
    seller: null,
    book_images: imagesByBook.get(b.id) ?? [],
  }));
}

export async function insertBook(input: {
  title: string;
  author: string;
  subject: string;
  course_code: string;
  edition?: string;
  isbn?: string;
  condition: number;
  price: number;
  is_free: boolean;
  description?: string;
  distance_km?: number;
}): Promise<BookRow | null> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error('You must be signed in to list a book.');

  const { data, error } = await supabase
    .from('books')
    .insert({
      title: input.title,
      author: input.author,
      subject: input.subject,
      course_code: input.course_code,
      edition: input.edition || null,
      isbn: input.isbn || null,
      condition: input.condition,
      price: input.price,
      is_free: input.is_free,
      images: [],
      description: input.description || null,
      distance_km: input.distance_km ?? 0,
      original_owner_id: userData.user.id,
      current_owner_id: userData.user.id,
    })
    .select('*')
    .single();
  if (error) {
    console.error('[db] insertBook error:', error.message);
    throw error;
  }
  return data;
}

export async function deleteBook(bookId: string): Promise<void> {
  const { error } = await supabase.from('books').delete().eq('id', bookId);
  if (error) {
    console.error('[db] deleteBook error:', error.message);
    throw error;
  }
}

// ---------- Profiles ----------

export async function fetchProfile(id: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (error) {
    console.error('[db] fetchProfile error:', error.message);
    throw error;
  }
  return data;
}

export async function fetchProfiles(ids: string[]): Promise<ProfileRow[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase.from('profiles').select('*').in('id', ids);
  if (error) {
    console.error('[db] fetchProfiles error:', error.message);
    throw error;
  }
  return data ?? [];
}

export async function updateProfile(
  id: string,
  patch: Partial<Pick<ProfileRow, 'name' | 'college' | 'course_branch' | 'year_semester' | 'state' | 'bio' | 'avatar'>>
): Promise<void> {
  const { error } = await supabase.from('profiles').update(patch).eq('id', id);
  if (error) {
    console.error('[db] updateProfile error:', error.message);
    throw error;
  }
}

// ---------- Reviews ----------

export async function fetchReviewsBySeller(sellerId: string): Promise<ReviewWithBuyer[]> {
  const { data: reviews, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('seller_id', sellerId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('[db] fetchReviewsBySeller error:', error.message);
    throw error;
  }
  if (!reviews || reviews.length === 0) return [];

  const buyerIds = Array.from(new Set(reviews.map((r) => r.buyer_id)));
  const { data: buyers, error: buyerErr } = await supabase.from('profiles').select('*').in('id', buyerIds);
  if (buyerErr) {
    console.error('[db] fetchReviewsBySeller buyer fetch error:', buyerErr.message);
  }
  const buyerMap = new Map<string, ProfileRow>();
  (buyers ?? []).forEach((b) => buyerMap.set(b.id, b));

  return reviews.map((r) => ({ ...r, buyer: buyerMap.get(r.buyer_id) ?? null }));
}

export async function insertReview(input: {
  seller_id: string;
  book_id?: string | null;
  rating: number;
  comment?: string;
}): Promise<void> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error('You must be signed in to leave a review.');
  const { error } = await supabase.from('reviews').insert({
    seller_id: input.seller_id,
    buyer_id: userData.user.id,
    book_id: input.book_id ?? null,
    rating: input.rating,
    comment: input.comment ?? null,
  });
  if (error) {
    console.error('[db] insertReview error:', error.message);
    throw error;
  }
}

// ---------- Transactions (book journey) ----------

export async function fetchTransactionsByBook(bookId: string): Promise<TransactionWithDetails[]> {
  const { data: txns, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('book_id', bookId)
    .order('created_at', { ascending: true });
  if (error) {
    console.error('[db] fetchTransactionsByBook error:', error.message);
    throw error;
  }
  if (!txns || txns.length === 0) return [];

  const ownerIds = Array.from(
    new Set(txns.flatMap((t) => [t.previous_owner_id, t.new_owner_id]))
  );
  const [ownersResult, bookResult] = await Promise.all([
    supabase.from('profiles').select('*').in('id', ownerIds),
    supabase.from('books').select('*').eq('id', bookId).maybeSingle(),
  ]);
  if (ownersResult.error) {
    console.error('[db] fetchTransactionsByBook owners error:', ownersResult.error.message);
  }
  const ownerMap = new Map<string, ProfileRow>();
  (ownersResult.data ?? []).forEach((o) => ownerMap.set(o.id, o));

  return txns.map((t) => ({
    ...t,
    book: (bookResult.data as BookRow) ?? null,
    previous_owner: ownerMap.get(t.previous_owner_id) ?? null,
    new_owner: ownerMap.get(t.new_owner_id) ?? null,
  }));
}

export async function fetchTransactionsForUser(userId: string): Promise<TransactionWithDetails[]> {
  const { data: txns, error } = await supabase
    .from('transactions')
    .select('*')
    .or(`previous_owner_id.eq.${userId},new_owner_id.eq.${userId}`)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('[db] fetchTransactionsForUser error:', error.message);
    throw error;
  }
  if (!txns || txns.length === 0) return [];

  const ownerIds = Array.from(
    new Set(txns.flatMap((t) => [t.previous_owner_id, t.new_owner_id]))
  );
  const [ownersResult, booksResult] = await Promise.all([
    supabase.from('profiles').select('*').in('id', ownerIds),
    supabase.from('books').select('*').in('id', Array.from(new Set(txns.map((t) => t.book_id)))),
  ]);
  if (ownersResult.error) console.error('[db] fetchTransactionsForUser owners error:', ownersResult.error.message);
  if (booksResult.error) console.error('[db] fetchTransactionsForUser books error:', booksResult.error.message);

  const ownerMap = new Map<string, ProfileRow>();
  (ownersResult.data ?? []).forEach((o) => ownerMap.set(o.id, o));
  const bookMap = new Map<string, BookRow>();
  (booksResult.data ?? []).forEach((b) => bookMap.set(b.id, b));

  return txns.map((t) => ({
    ...t,
    book: bookMap.get(t.book_id) ?? null,
    previous_owner: ownerMap.get(t.previous_owner_id) ?? null,
    new_owner: ownerMap.get(t.new_owner_id) ?? null,
  }));
}

export async function requestBook(input: {
  book_id: string;
  previous_owner_id: string;
  transaction_type: string;
  price?: number | null;
}): Promise<void> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error('You must be signed in to request a book.');
  const { error } = await supabase.from('transactions').insert({
    book_id: input.book_id,
    previous_owner_id: input.previous_owner_id,
    new_owner_id: userData.user.id,
    transaction_type: input.transaction_type,
    price: input.price ?? null,
    status: 'pending',
  });
  if (error) {
    console.error('[db] requestBook error:', error.message);
    throw error;
  }
}

export async function updateTransactionStatus(
  txnId: string,
  status: 'completed' | 'cancelled'
): Promise<void> {
  const { error } = await supabase.from('transactions').update({ status }).eq('id', txnId);
  if (error) {
    console.error('[db] updateTransactionStatus error:', error.message);
    throw error;
  }
}

// ---------- Impact (computed from real data) ----------

export async function fetchImpactStats(): Promise<{
  booksListed: number;
  co2Saved: number;
  moneySaved: number;
  circulationRate: string;
  completedTransfers: number;
}> {
  // Query 1: total books count (head-only, no data transfer)
  const { count: booksListed, error: e1 } = await supabase
    .from('books')
    .select('*', { count: 'exact', head: true });
  if (e1) {
    console.error('[db] fetchImpactStats books count error:', e1.message);
    throw e1;
  }

  // Query 2: all completed transaction data in one call (price + book_id for both money and circulation)
  const { data: txns, error: e2 } = await supabase
    .from('transactions')
    .select('price, book_id')
    .eq('status', 'completed');
  if (e2) {
    console.error('[db] fetchImpactStats transactions error:', e2.message);
    throw e2;
  }

  const completed = txns ?? [];
  const completedTransfers = completed.length;
  const moneySaved = completed.reduce((sum, t) => sum + Number(t.price ?? 0), 0);
  const co2Saved = completedTransfers * 2;

  const distinctBookIds = new Set(completed.map((t) => t.book_id));
  const rate = distinctBookIds.size > 0
    ? (completedTransfers / distinctBookIds.size).toFixed(1)
    : '0';
  const circulationRate = `${rate}x`;

  return {
    booksListed: booksListed ?? 0,
    co2Saved,
    moneySaved,
    circulationRate,
    completedTransfers,
  };
}

export async function fetchWeeklyActivity(): Promise<
  { week: string; booksListed: number; co2Saved: number; moneySaved: number }[]
> {
  const [booksResult, txnsResult] = await Promise.all([
    supabase.from('books').select('created_at').order('created_at', { ascending: true }),
    supabase.from('transactions').select('price, completed_at').eq('status', 'completed').order('completed_at', { ascending: true }),
  ]);

  if (booksResult.error) {
    console.error('[db] fetchWeeklyActivity books error:', booksResult.error.message);
    throw booksResult.error;
  }
  if (txnsResult.error) {
    console.error('[db] fetchWeeklyActivity txns error:', txnsResult.error.message);
  }

  const books = booksResult.data ?? [];
  const txns = txnsResult.data ?? [];

  const now = new Date();
  const weeks: { label: string; start: Date; end: Date }[] = [];
  for (let i = 7; i >= 0; i--) {
    const end = new Date(now);
    end.setDate(now.getDate() - i * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 7);
    weeks.push({ label: `W${8 - i}`, start, end });
  }

  return weeks.map((w) => {
    const booksListed = (books ?? []).filter((b) => {
      const d = new Date(b.created_at);
      return d >= w.start && d < w.end;
    }).length;
    const weekTxns = (txns ?? []).filter((t) => {
      if (!t.completed_at) return false;
      const d = new Date(t.completed_at);
      return d >= w.start && d < w.end;
    });
    const moneySaved = weekTxns.reduce((s, t) => s + Number(t.price ?? 0), 0);
    const co2Saved = weekTxns.length * 2;
    return { week: w.label, booksListed, co2Saved, moneySaved };
  });
}

// ---------- Book Requests (AI matching input) ----------

export async function fetchBookRequests(userId: string): Promise<BookRequestRow[]> {
  const { data, error } = await supabase
    .from('book_requests')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('[db] fetchBookRequests error:', error.message);
    throw error;
  }
  return data ?? [];
}

export async function insertBookRequest(input: {
  title: string;
  author?: string;
  subject?: string;
  course_code?: string;
  isbn?: string;
  preferred_condition?: string;
  max_price?: number | null;
  whatsapp_number?: string;
}): Promise<BookRequestRow | null> {
  const { data, error } = await supabase
    .from('book_requests')
    .insert({
      title: input.title.trim(),
      author: input.author?.trim() || null,
      subject: input.subject?.trim() || null,
      course_code: input.course_code?.trim() || null,
      isbn: input.isbn?.trim() || null,
      preferred_condition: input.preferred_condition ?? 'Any',
      max_price: input.max_price ?? null,
      whatsapp_number: input.whatsapp_number?.trim() || null,
    })
    .select('*')
    .single();
  if (error) {
    console.error('[db] insertBookRequest error:', error.message);
    throw error;
  }
  return data;
}

export async function updateBookRequestStatus(
  requestId: string,
  status: 'active' | 'fulfilled' | 'cancelled' | 'notified'
): Promise<void> {
  const { error } = await supabase.from('book_requests').update({ status }).eq('id', requestId);
  if (error) {
    console.error('[db] updateBookRequestStatus error:', error.message);
    throw error;
  }
}

export async function deleteBookRequest(requestId: string): Promise<void> {
  const { error } = await supabase.from('book_requests').delete().eq('id', requestId);
  if (error) {
    console.error('[db] deleteBookRequest error:', error.message);
    throw error;
  }
}

// ---------- Match Notifications ----------

export async function fetchNotifications(userId: string): Promise<NotificationWithBook[]> {
  const { data: notifs, error } = await supabase
    .from('match_notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('[db] fetchNotifications error:', error.message);
    throw error;
  }
  if (!notifs || notifs.length === 0) return [];

  const bookIds = Array.from(new Set(notifs.map((n) => n.book_id)));
  const { data: books, error: bookErr } = await supabase.from('books').select('*').in('id', bookIds);
  if (bookErr) {
    console.error('[db] fetchNotifications books error:', bookErr.message);
  }
  const bookMap = new Map<string, BookRow>();
  (books ?? []).forEach((b) => bookMap.set(b.id, b));

  return notifs.map((n) => ({ ...n, book: bookMap.get(n.book_id) ?? null }));
}

// ---------- User Contact Info (WhatsApp) ----------

export async function fetchContactInfo(userId: string): Promise<UserContactInfoRow | null> {
  const { data, error } = await supabase
    .from('user_contact_info')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) {
    console.error('[db] fetchContactInfo error:', error.message);
    throw error;
  }
  return data;
}

export async function updateContactInfo(
  userId: string,
  patch: { whatsapp_number?: string | null; whatsapp_consent?: boolean }
): Promise<void> {
  const { error } = await supabase
    .from('user_contact_info')
    .upsert({ user_id: userId, ...patch, updated_at: new Date().toISOString() })
    .eq('user_id', userId);
  if (error) {
    console.error('[db] updateContactInfo error:', error.message);
    throw error;
  }
}

// ---------- AI Match Trigger ----------

export async function triggerMatchNotify(bookId: string): Promise<{ matches: number; error: string | null }> {
  const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/match-notify`;
  const maxRetries = 2;
  let lastError: string | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ book_id: bookId }),
      });

      if (response.status >= 500 && attempt < maxRetries) {
        lastError = `Server error (${response.status}), retrying…`;
        continue;
      }

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        return { matches: 0, error: body.error ?? `Request failed (${response.status})` };
      }

      const data = await response.json();
      return { matches: data.matches ?? 0, error: null };
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Network error';
      if (attempt < maxRetries) continue;
    }
  }

  return { matches: 0, error: lastError ?? 'Request failed after retries' };
}

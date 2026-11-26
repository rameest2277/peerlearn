import type { Book, Seller, Review } from '@/data/types';
import { DEFAULT_BOOK_IMAGE } from '@/lib/storage';

export interface ProfileRow {
  id: string;
  name: string;
  college: string | null;
  course_branch: string | null;
  year_semester: string | null;
  state: string | null;
  bio: string | null;
  avatar: string | null;
  rating: number;
  books_sold: number;
  response_time: string;
  created_at: string;
}

export interface BookRow {
  id: string;
  title: string;
  author: string;
  subject: string | null;
  course_code: string;
  edition: string | null;
  isbn: string | null;
  condition: number;
  price: number;
  is_free: boolean;
  images: string[];
  description: string | null;
  distance_km: number;
  status: string;
  original_owner_id: string;
  current_owner_id: string;
  created_at: string;
}

export interface TransactionRow {
  id: string;
  book_id: string;
  previous_owner_id: string;
  new_owner_id: string;
  transaction_type: string;
  price: number | null;
  status: string;
  created_at: string;
  completed_at: string | null;
}

export interface ReviewRow {
  id: string;
  seller_id: string;
  buyer_id: string;
  book_id: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface BookImageRow {
  id: string;
  book_id: string;
  image_url: string;
  storage_path: string;
  position: number;
  label: string | null;
  created_at: string;
}

export interface BookWithSeller extends BookRow {
  seller: ProfileRow | null;
  book_images?: BookImageRow[];
}

export interface TransactionWithDetails extends TransactionRow {
  book: BookRow | null;
  previous_owner: ProfileRow | null;
  new_owner: ProfileRow | null;
}

export interface ReviewWithBuyer extends ReviewRow {
  buyer: ProfileRow | null;
}

export interface UserContactInfoRow {
  user_id: string;
  whatsapp_number: string | null;
  whatsapp_consent: boolean;
  updated_at: string;
}

export interface BookRequestRow {
  id: string;
  user_id: string;
  title: string;
  author: string | null;
  subject: string | null;
  course_code: string | null;
  isbn: string | null;
  preferred_condition: string | null;
  max_price: number | null;
  whatsapp_number: string | null;
  status: string;
  notified_at: string | null;
  created_at: string;
}

export interface MatchNotificationRow {
  id: string;
  book_id: string;
  user_id: string;
  book_request_id: string | null;
  match_score: number;
  match_reason: string | null;
  message_body: string | null;
  whatsapp_status: string;
  created_at: string;
}

export interface NotificationWithBook extends MatchNotificationRow {
  book: BookRow | null;
}

// Convert a profile row to the frontend Seller shape used by existing components.
export function profileToSeller(p: ProfileRow, reviews: ReviewWithBuyer[] = []): Seller {
  return {
    id: p.id,
    name: p.name,
    college: p.college ?? '',
    state: p.state ?? '',
    avatar: p.avatar ?? `https://api.dicebear.com/7.x/adventurer/svg?seed=${p.id}`,
    rating: Number(p.rating) || 0,
    booksSold: p.books_sold ?? 0,
    responseTime: p.response_time ?? '',
    joinedYear: new Date(p.created_at).getFullYear(),
    bio: p.bio ?? '',
    reviews: reviews.map(reviewRowToReview),
  };
}

export function reviewRowToReview(r: ReviewWithBuyer): Review {
  return {
    id: r.id,
    buyerName: r.buyer?.name ?? 'Anonymous',
    buyerAvatar: r.buyer?.avatar ?? `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${r.buyer_id}`,
    rating: r.rating,
    comment: r.comment ?? '',
    date: r.created_at,
  };
}

export function bookRowToBook(b: BookWithSeller): Book {
  let images: string[];
  let imageLabels: string[];
  if (b.book_images && b.book_images.length > 0) {
    // Sort front_cover to position 0 so it's always the primary thumbnail,
    // then preserve original position order for the rest.
    const sorted = [...b.book_images].sort((a, c) => {
      if (a.label === 'front_cover' && c.label !== 'front_cover') return -1;
      if (c.label === 'front_cover' && a.label !== 'front_cover') return 1;
      return a.position - c.position;
    });
    images = sorted.map((img) => img.image_url);
    imageLabels = sorted.map((img) => img.label ?? '');
  } else if (b.images?.length) {
    // Seller-provided image URLs come first; the ISBN cover guess can return a
    // blank 1x1 GIF for books OpenLibrary has no photo for, so only use it as a fallback.
    images = b.images;
    imageLabels = b.images.map(() => '');
  } else if (b.isbn) {
    images = [`https://covers.openlibrary.org/b/isbn/${b.isbn}-L.jpg`];
    imageLabels = ['front_cover'];
  } else {
    images = [];
    imageLabels = [];
  }
  return {
    id: b.id,
    title: b.title,
    author: b.author,
    courseCode: b.course_code,
    price: Number(b.price) || 0,
    condition: b.condition,
    sellerId: b.current_owner_id,
    images,
    imageLabels,
    description: b.description ?? '',
    distanceKm: Number(b.distance_km) || 0,
    listedDate: b.created_at,
    edition: b.edition ?? undefined,
    category: b.subject ?? 'General',
  };
}

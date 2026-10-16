export interface Seller {
  id: string;
  name: string;
  college: string;
  state: string;
  avatar: string;
  rating: number;
  booksSold: number;
  responseTime: string;
  joinedYear: number;
  bio: string;
  reviews: Review[];
}

export interface Review {
  id: string;
  buyerName: string;
  buyerAvatar: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  courseCode: string;
  price: number;
  condition: number; // 1-5
  sellerId: string;
  images: string[];
  imageLabels: string[];
  description: string;
  distanceKm: number;
  listedDate: string;
  edition?: string;
  category: string;
}

export interface WeeklyStat {
  week: string;
  booksListed: number;
  co2Saved: number;
  moneySaved: number;
}

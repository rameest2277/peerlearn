import type { Seller } from './types';

export const sellers: Seller[] = [
  {
    id: 's1',
    name: 'Aarav Sharma',
    college: 'IIT Bombay',
    avatar: 'https://i.pravatar.cc/150?img=12',
    rating: 4.8,
    booksSold: 34,
    responseTime: 'Usually replies within 2 hours',
    joinedYear: 2022,
    bio: 'Final-year Computer Science student. Selling my used textbooks to juniors at fair prices. Always happy to negotiate bundles.',
    reviews: [
      { id: 'r1', buyerName: 'Priya N.', buyerAvatar: 'https://i.pravatar.cc/100?img=45', rating: 5, comment: 'Book was in better condition than described. Quick meetup at campus gate!', date: '2026-07-12' },
      { id: 'r2', buyerName: 'Rahul M.', buyerAvatar: 'https://i.pravatar.cc/100?img=33', rating: 5, comment: 'Great price, smooth transaction. Highly recommend.', date: '2026-06-28' },
      { id: 'r3', buyerName: 'Sneha K.', buyerAvatar: 'https://i.pravatar.cc/100?img=47', rating: 4, comment: 'Good book, slight delay in reply but otherwise fine.', date: '2026-05-15' },
    ],
  },
  {
    id: 's2',
    name: 'Diya Patel',
    college: 'NIT Surat',
    avatar: 'https://i.pravatar.cc/150?img=20',
    rating: 4.9,
    booksSold: 51,
    responseTime: 'Usually replies within 1 hour',
    joinedYear: 2021,
    bio: 'Mechanical Engineering senior. I keep my books clean and pass them on once a semester ends. Bundle discounts available.',
    reviews: [
      { id: 'r4', buyerName: 'Karan V.', buyerAvatar: 'https://i.pravatar.cc/100?img=51', rating: 5, comment: 'Best seller on PeerLearn. Gave me extra notes for free!', date: '2026-07-20' },
      { id: 'r5', buyerName: 'Ananya R.', buyerAvatar: 'https://i.pravatar.cc/100?img=48', rating: 5, comment: 'Super responsive and friendly. Book like new.', date: '2026-06-30' },
      { id: 'r6', buyerName: 'Vikram S.', buyerAvatar: 'https://i.pravatar.cc/100?img=53', rating: 5, comment: 'Got three books in a bundle for a great deal.', date: '2026-05-02' },
    ],
  },
  {
    id: 's3',
    name: 'Rohan Mehta',
    college: 'BITS Pilani',
    avatar: 'https://i.pravatar.cc/150?img=15',
    rating: 4.6,
    booksSold: 22,
    responseTime: 'Usually replies within 4 hours',
    joinedYear: 2023,
    bio: 'Electronics & Communication junior. Selling textbooks and lab manuals. Open to shipping within the city.',
    reviews: [
      { id: 'r7', buyerName: 'Meera J.', buyerAvatar: 'https://i.pravatar.cc/100?img=44', rating: 5, comment: 'Exactly as described. Thanks!', date: '2026-07-05' },
      { id: 'r8', buyerName: 'Arjun T.', buyerAvatar: 'https://i.pravatar.cc/100?img=57', rating: 4, comment: 'Good deal, took a day to reply though.', date: '2026-06-18' },
    ],
  },
  {
    id: 's4',
    name: 'Ishita Gupta',
    college: 'Delhi University',
    avatar: 'https://i.pravatar.cc/150?img=31',
    rating: 4.7,
    booksSold: 40,
    responseTime: 'Usually replies within 3 hours',
    joinedYear: 2022,
    bio: 'Economics honours student. Selling reference books and novels. Pickup available at North Campus metro station.',
    reviews: [
      { id: 'r9', buyerName: 'Sahil B.', buyerAvatar: 'https://i.pravatar.cc/100?img=60', rating: 5, comment: 'Lovely seller, book was spotless. Will buy again.', date: '2026-07-22' },
      { id: 'r10', buyerName: 'Tara D.', buyerAvatar: 'https://i.pravatar.cc/100?img=49', rating: 4, comment: 'Nice book, meetup was a bit rushed.', date: '2026-06-10' },
      { id: 'r11', buyerName: 'Nikhil P.', buyerAvatar: 'https://i.pravatar.cc/100?img=58', rating: 5, comment: 'Fair price and friendly. Recommended.', date: '2026-05-25' },
    ],
  },
  {
    id: 's5',
    name: 'Kabir Singh',
    college: 'VIT Vellore',
    avatar: 'https://i.pravatar.cc/150?img=68',
    rating: 4.5,
    booksSold: 18,
    responseTime: 'Usually replies within 6 hours',
    joinedYear: 2023,
    bio: 'Information Tech sophomore. Clearing out first-year books. Happy to ship pan-India via DTDC.',
    reviews: [
      { id: 'r12', buyerName: 'Riya G.', buyerAvatar: 'https://i.pravatar.cc/100?img=46', rating: 4, comment: 'Book arrived safely packed. Decent condition.', date: '2026-07-18' },
      { id: 'r13', buyerName: 'Dev A.', buyerAvatar: 'https://i.pravatar.cc/100?img=54', rating: 5, comment: 'Smooth shipping, good communication.', date: '2026-06-22' },
    ],
  },
];

export const getSellerById = (id: string): Seller | undefined =>
  sellers.find((s) => s.id === id);

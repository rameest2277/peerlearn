/*
# Seed reviews and a couple of completed transactions (book journey)

## Purpose
1. Inserts reviews for each demo seller so ratings display and the rating trigger
   recomputes profiles.rating from real review averages.
2. Inserts two completed transactions to demonstrate the ownership-history feature:
   - Book b0000002 (originally Aarav's) was sold to Diya.
   - Book b0000011 (originally Ishita's) was donated to Kabir.

## Important notes
1. Uses valid UUIDs for all id columns.
2. The transactions trigger fires on these inserts, updating books_sold and
   book ownership automatically. original_owner_id is never overwritten.
*/

-- Reviews (valid UUIDs)
INSERT INTO public.reviews (id, seller_id, buyer_id, book_id, rating, comment, created_at) VALUES
('a0000001-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222','b0000002-0000-0000-0000-000000000002',5,'Book was in better condition than described. Quick meetup at campus gate!','2026-07-12'),
('a0000002-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','33333333-3333-3333-3333-333333333333','b0000003-0000-0000-0000-000000000003',5,'Great price, smooth transaction. Highly recommend.','2026-06-28'),
('a0000003-0000-0000-0000-000000000003','11111111-1111-1111-1111-111111111111','44444444-4444-4444-4444-444444444444',NULL,4,'Good book, slight delay in reply but otherwise fine.','2026-05-15'),
('a0000004-0000-0000-0000-000000000004','22222222-2222-2222-2222-222222222222','11111111-1111-1111-1111-111111111111','b0000006-0000-0000-0000-000000000006',5,'Best seller on PeerLearn. Gave me extra notes for free!','2026-07-20'),
('a0000005-0000-0000-0000-000000000005','22222222-2222-2222-2222-222222222222','44444444-4444-4444-4444-444444444444',NULL,5,'Super responsive and friendly. Book like new.','2026-06-30'),
('a0000006-0000-0000-0000-000000000006','22222222-2222-2222-2222-222222222222','55555555-5555-5555-5555-555555555555',NULL,5,'Got three books in a bundle for a great deal.','2026-05-02'),
('a0000007-0000-0000-0000-000000000007','33333333-3333-3333-3333-333333333333','44444444-4444-4444-4444-444444444444',NULL,5,'Exactly as described. Thanks!','2026-07-05'),
('a0000008-0000-0000-0000-000000000008','33333333-3333-3333-3333-333333333333','11111111-1111-1111-1111-111111111111',NULL,4,'Good deal, took a day to reply though.','2026-06-18'),
('a0000009-0000-0000-0000-000000000009','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555555',NULL,5,'Lovely seller, book was spotless. Will buy again.','2026-07-22'),
('a0000010-0000-0000-0000-000000000010','44444444-4444-4444-4444-444444444444','22222222-2222-2222-2222-222222222222',NULL,4,'Nice book, meetup was a bit rushed.','2026-06-10'),
('a0000011-0000-0000-0000-000000000011','44444444-4444-4444-4444-444444444444','11111111-1111-1111-1111-111111111111',NULL,5,'Fair price and friendly. Recommended.','2026-05-25'),
('a0000012-0000-0000-0000-000000000012','55555555-5555-5555-5555-555555555555','33333333-3333-3333-3333-333333333333',NULL,4,'Book arrived safely packed. Decent condition.','2026-07-18'),
('a0000013-0000-0000-0000-000000000013','55555555-5555-5555-5555-555555555555','22222222-2222-2222-2222-222222222222',NULL,5,'Smooth shipping, good communication.','2026-06-22')
ON CONFLICT (id) DO NOTHING;

-- Completed transactions (book journey). Trigger moves ownership + counts sold.
INSERT INTO public.transactions (id, book_id, previous_owner_id, new_owner_id, transaction_type, price, status, created_at, completed_at)
VALUES ('c0000001-0000-0000-0000-000000000001','b0000002-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222','sale',420,'completed','2026-07-10','2026-07-12')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.transactions (id, book_id, previous_owner_id, new_owner_id, transaction_type, price, status, created_at, completed_at)
VALUES ('c0000002-0000-0000-0000-000000000002','b0000011-0000-0000-0000-000000000011','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555555','donation',0,'completed','2026-06-05','2026-06-08')
ON CONFLICT (id) DO NOTHING;

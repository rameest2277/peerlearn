# Project memory

## Product intent & audience

- Book marketplace application where users list, browse, search, and transact books.
- Search page displays book listings rendered from live database records, not static page data.
- Users can remove listings; removal deletes the underlying record from the marketplace.

## Brand personality & voice

- Utility/transaction-focused marketplace tone.
- Explanatory messaging emphasizes what data was affected and what was not.

## Visual design & UX direction

- Search results rendered as cards.
- Each card surfaces at least book title and author (e.g., "Dp" by "Niik").
- Cards map 1:1 to database listings; UI edits imply data mutations.

## Decisions, constraints & rationale

- Search results are live data; deleting a visible card means deleting the book listing record, not editing page markup.
- Before deletion, listings are checked for attached images, transactions, reviews, and notifications to avoid orphaned references.
- Listings with no attachments can be safely hard-deleted.

## Open questions & assumptions

- Backend/database implementation and full book listing schema are not yet visible; assumed to support relational checks and cascading cleanup.
- Auth/permissions model for who can delete listings is unspecified.
- Whether soft-delete is preferred over hard-delete is unconfirmed.
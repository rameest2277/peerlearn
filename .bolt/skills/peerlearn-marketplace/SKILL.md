---
name: peerlearn-marketplace
description: Product principles and quality bar for building PeerLearn, a student-first used textbook marketplace. Use whenever adding, editing, or improving any PeerLearn feature related to books, sellers, buyers, listings, search, matching, notifications, or marketplace UI — even if the user doesn't mention these principles directly.
---

# PeerLearn Marketplace Principles

PeerLearn is a student-first used textbook marketplace. Every change should keep the
product simple, trustworthy, and easy to use on a phone, because students browse and
list books between classes, often on limited data and small screens.

## Core principles

**Students first.** Design for a student with a phone and a tight budget. Prefer the
simplest interface that gets the job done; resist adding controls, options, or
dashboards that only make sense to power users. Mobile-friendly is not an afterthought —
treat small screens as the primary target and let the desktop layout adapt upward.

**Connect buyers and sellers.** Features succeed when they shorten the path between a
student who wants a book and a student who has one. Search, matching, notifications, and
messaging should surface the right counterpart quickly and get out of the way.

**Real photos and honest book details.** Book listings must prioritize seller-uploaded
photos and clear book/course information (title, author, edition, course, condition,
price). Never invent, fabricate, or "fill in" book data that a seller did not provide,
and never use placeholder imagery as if it were a real listing photo — fake or misleading
book information destroys the trust the marketplace runs on.

**Sustainability.** The product exists to keep textbooks in circulation. When a design
choice comes up, favor the option that encourages reuse — reselling, trading, passing
books on — over consumption.

**Match the existing design.** New features must look and behave like PeerLearn already
does: reuse existing components, layout patterns, colors, and spacing before introducing
anything new. A feature that works but looks foreign is not done.

**Preserve what works.** Changes should not break or regress existing functionality.
When editing a feature, understand how it currently behaves before changing it, and keep
existing flows working unless the user explicitly asks to change them.

## Definition of done

A feature is done right when:

- It works reliably, including error and empty states (a failed search, no listings yet,
  an offline image — each shows a clear, friendly message instead of a broken screen).
- It matches the existing PeerLearn design language and is easy for a student to use
  without explanation.
- It contains no fake or misleading book information — real seller photos, real details.
- Existing functionality still works after the change.

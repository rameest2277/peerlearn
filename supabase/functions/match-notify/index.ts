import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface BookRow {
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
  current_owner_id: string;
  original_owner_id: string;
}

interface BookRequestRow {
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
}

interface ProfileRow {
  id: string;
  name: string;
  college: string | null;
}

// ---------- AI Matching Algorithm ----------

function normalize(s: string | null): string {
  return (s ?? "").toLowerCase().trim().replace(/[^a-z0-9\s]/g, "");
}

function tokenize(s: string): string[] {
  return s.split(/\s+/).filter((w) => w.length > 1);
}

function jaccardSimilarity(a: string[], b: string[]): number {
  const setA = new Set(a);
  const setB = new Set(b);
  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return union.size === 0 ? 0 : intersection.size / union.size;
}

function computeMatchScore(book: BookRow, request: BookRequestRow): { score: number; reason: string } {
  let score = 0;
  const reasons: string[] = [];

  // ISBN exact match — strongest signal (40 pts)
  if (book.isbn && request.isbn && normalize(book.isbn) === normalize(request.isbn)) {
    score += 40;
    reasons.push("ISBN match");
  }

  // Title similarity (up to 35 pts)
  const bookTitleTokens = tokenize(normalize(book.title));
  const reqTitleTokens = tokenize(normalize(request.title));
  const titleSim = jaccardSimilarity(bookTitleTokens, reqTitleTokens);
  if (titleSim > 0) {
    score += Math.round(titleSim * 35);
    if (titleSim >= 0.8) reasons.push("title match");
    else if (titleSim >= 0.5) reasons.push("similar title");
  }

  // Author match (up to 15 pts)
  if (book.author && request.author) {
    const bookAuthorTokens = tokenize(normalize(book.author));
    const reqAuthorTokens = tokenize(normalize(request.author));
    const authorSim = jaccardSimilarity(bookAuthorTokens, reqAuthorTokens);
    if (authorSim >= 0.5) {
      score += Math.round(authorSim * 15);
      reasons.push("author match");
    }
  }

  // Subject match (up to 15 pts)
  if (book.subject && request.subject) {
    const bookSubjectTokens = tokenize(normalize(book.subject));
    const reqSubjectTokens = tokenize(normalize(request.subject));
    const subjectSim = jaccardSimilarity(bookSubjectTokens, reqSubjectTokens);
    if (subjectSim >= 0.5) {
      score += Math.round(subjectSim * 15);
      reasons.push("subject match");
    }
  }

  // Course code match (up to 20 pts)
  if (book.course_code && request.course_code) {
    if (normalize(book.course_code) === normalize(request.course_code)) {
      score += 20;
      reasons.push("course code match");
    }
  }

  return { score: Math.min(score, 100), reason: reasons.join(", ") || "partial match" };
}

// ---------- Wanted Books matching (course code + max price) ----------

function isWantedMatch(book: BookRow, request: BookRequestRow): boolean {
  // Course code must match (required)
  if (!request.course_code || !book.course_code) return false;
  if (normalize(book.course_code) !== normalize(request.course_code)) return false;

  // If max_price is set, book price must be <= max_price
  if (request.max_price != null && !book.is_free) {
    if (Number(book.price) > Number(request.max_price)) return false;
  }

  return true;
}

// ---------- n8n webhook for WhatsApp ----------

async function sendN8nWebhook(payload: {
  whatsapp_number: string;
  buyer_name: string;
  book_title: string;
  course_code: string;
  price: number;
  is_free: boolean;
  condition: number;
  book_image: string | null;
  seller_name: string;
  book_id: string;
}): Promise<{ success: boolean; error?: string }> {
  const webhookUrl = Deno.env.get("N8N_WEBHOOK_URL");
  if (!webhookUrl) {
    console.log("[n8n] N8N_WEBHOOK_URL not configured. Skipping WhatsApp webhook.");
    return { success: false, error: "N8N_WEBHOOK_URL not configured" };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errBody = await response.text();
      return { success: false, error: `n8n webhook error: ${response.status} ${errBody}` };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { book_id } = await req.json();
    if (!book_id) {
      return new Response(
        JSON.stringify({ error: "book_id is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // 1. Fetch the newly listed book
    const { data: book, error: bookErr } = await supabase
      .from("books")
      .select("*")
      .eq("id", book_id)
      .maybeSingle();

    if (bookErr || !book) {
      return new Response(
        JSON.stringify({ error: "Book not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Don't match if the book is already transferred
    if (book.status === "transferred") {
      return new Response(
        JSON.stringify({ matches: 0, message: "Book already transferred" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const bookRow = book as BookRow;

    // 2. Fetch all active book requests (excluding the book owner's own requests)
    const { data: requests, error: reqErr } = await supabase
      .from("book_requests")
      .select("*")
      .eq("status", "active")
      .neq("user_id", bookRow.current_owner_id);

    if (reqErr) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch book requests" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!requests || requests.length === 0) {
      return new Response(
        JSON.stringify({ matches: 0, message: "No active book requests to match" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 3. Run Wanted Books matching (course code + max price)
    const wantedMatches: BookRequestRow[] = [];
    for (const request of requests as BookRequestRow[]) {
      if (isWantedMatch(bookRow, request)) {
        wantedMatches.push(request);
      }
    }

    // 4. Run AI matching for in-app notifications (score >= 30)
    const aiMatchResults: { request: BookRequestRow; score: number; reason: string }[] = [];
    for (const request of requests as BookRequestRow[]) {
      const { score, reason } = computeMatchScore(bookRow, request);
      if (score >= 30) {
        aiMatchResults.push({ request, score, reason });
      }
    }

    if (wantedMatches.length === 0 && aiMatchResults.length === 0) {
      return new Response(
        JSON.stringify({ matches: 0, message: "No matches found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch seller profile for webhook payload
    const { data: sellerProfile } = await supabase
      .from("profiles")
      .select("id, name, college")
      .eq("id", bookRow.current_owner_id)
      .maybeSingle() as { data: ProfileRow | null };

    let webhookSentCount = 0;
    let notificationsInserted = 0;

    // Batch-fetch all buyer profiles for wanted matches (avoids N+1 queries)
    const wantedUserIds = new Set(wantedMatches.map((m) => m.user_id));
    const { data: buyerProfiles } = await supabase
      .from("profiles")
      .select("id, name, college")
      .in("id", Array.from(wantedUserIds));
    const buyerMap = new Map<string, ProfileRow>();
    (buyerProfiles ?? []).forEach((p) => buyerMap.set(p.id, p));

    // 5. Process Wanted Books matches — update status, send n8n webhook, create in-app notification
    for (const match of wantedMatches) {
      const buyerProfile = buyerMap.get(match.user_id);

      // Update request status to 'notified' and set notified_at
      const { error: updateErr } = await supabase
        .from("book_requests")
        .update({ status: "notified", notified_at: new Date().toISOString() })
        .eq("id", match.id);
      if (updateErr) {
        console.error(`[match-notify] Failed to update request ${match.id}:`, updateErr.message);
      }

      // Send n8n webhook for WhatsApp
      let whatsappStatus = "skipped";
      if (match.whatsapp_number) {
        const webhookResult = await sendN8nWebhook({
          whatsapp_number: match.whatsapp_number,
          buyer_name: buyerProfile?.name ?? "Student",
          book_title: bookRow.title,
          course_code: bookRow.course_code,
          price: Number(bookRow.price),
          is_free: bookRow.is_free,
          condition: bookRow.condition,
          book_image: bookRow.images?.[0] ?? null,
          seller_name: sellerProfile?.name ?? "A seller",
          book_id: bookRow.id,
        });
        if (webhookResult.success) {
          whatsappStatus = "sent";
          webhookSentCount++;
        } else {
          whatsappStatus = "failed";
          console.error(`[match-notify] Webhook failed for user ${match.user_id}:`, webhookResult.error);
        }
      }

      // Create in-app notification (deduplication via UNIQUE constraint)
      const { error: insertErr } = await supabase
        .from("match_notifications")
        .upsert({
          book_id: book_id,
          user_id: match.user_id,
          book_request_id: match.id,
          match_score: 100,
          match_reason: "course code match",
          message_body: `Good news! A book you requested is now available: ${bookRow.title} (${bookRow.course_code})`,
          whatsapp_status: whatsappStatus,
        }, { onConflict: "book_id,user_id" });

      if (insertErr) {
        console.error(`[match-notify] Failed to insert notification for user ${match.user_id}:`, insertErr.message);
      } else {
        notificationsInserted++;
      }
    }

    // 6. Process AI matches — create in-app notifications for score-based matches
    // (only for requests that weren't already matched as wanted books)
    for (const match of aiMatchResults) {
      if (wantedUserIds.has(match.request.user_id)) continue; // already notified

      const { error: insertErr } = await supabase
        .from("match_notifications")
        .upsert({
          book_id: book_id,
          user_id: match.request.user_id,
          book_request_id: match.request.id,
          match_score: match.score,
          match_reason: match.reason,
          message_body: `A book matching your request is now available: ${bookRow.title}`,
          whatsapp_status: "skipped",
        }, { onConflict: "book_id,user_id" });

      if (insertErr) {
        console.error(`[match-notify] Failed to insert AI notification for user ${match.request.user_id}:`, insertErr.message);
      } else {
        notificationsInserted++;
      }
    }

    return new Response(
      JSON.stringify({
        matches: wantedMatches.length,
        webhook_sent: webhookSentCount,
        notifications: notificationsInserted,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Internal error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

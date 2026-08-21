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
  current_owner_id: string;
}

interface BookRequestRow {
  id: string;
  user_id: string;
  title: string;
  author: string | null;
  subject: string | null;
  course_code: string | null;
  isbn: string | null;
}

interface ContactInfoRow {
  user_id: string;
  whatsapp_number: string | null;
  whatsapp_consent: boolean;
}

interface MatchResult {
  request: BookRequestRow;
  score: number;
  reason: string;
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

function buildWhatsAppMessage(book: BookRow, appUrl: string): string {
  const conditionLabels: Record<number, string> = {
    5: "Like New",
    4: "Very Good",
    3: "Good",
    2: "Fair",
    1: "Poor",
  };
  const priceText = book.is_free ? "Free / Donation" : `₹${Number(book.price).toLocaleString("en-IN")}`;
  const condition = conditionLabels[book.condition] ?? "Good";

  return [
    "📚 Book Available on PeerLearn!",
    "",
    `${book.title} is now available.`,
    `💰 Price: ${priceText}`,
    `📖 Condition: ${condition}`,
    "",
    "If you want to purchase this book, visit PeerLearn:",
    `${appUrl}/book/${book.id}`,
    "",
    "Open the app to view the complete details and contact the seller.",
  ].join("\n");
}

async function sendWhatsAppMessage(
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  // WhatsApp Business API integration via Meta Cloud API.
  // Requires WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID secrets.
  const token = Deno.env.get("WHATSAPP_TOKEN");
  const phoneNumberId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");

  if (!token || !phoneNumberId) {
    // WhatsApp API not configured — log the message and mark as 'skipped'.
    // This allows the matching pipeline to work without the WhatsApp API;
    // notifications are still stored in the DB for the user to see in-app.
    console.log("[WhatsApp] API not configured. Message would be sent to:", phoneNumber);
    console.log("[WhatsApp] Message body:", message);
    return { success: false, error: "WhatsApp API not configured" };
  }

  try {
    const url = `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: phoneNumber,
        type: "text",
        text: { body: message },
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      return { success: false, error: `WhatsApp API error: ${response.status} ${errBody}` };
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

    // 2. Fetch all active book requests (excluding the book owner's own requests)
    const { data: requests, error: reqErr } = await supabase
      .from("book_requests")
      .select("*")
      .eq("status", "active")
      .neq("user_id", book.current_owner_id);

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

    // 3. Run AI matching algorithm
    const matchResults: MatchResult[] = [];
    for (const request of requests as BookRequestRow[]) {
      const { score, reason } = computeMatchScore(book as BookRow, request);
      // Threshold: score >= 30 is a "strong match"
      if (score >= 30) {
        matchResults.push({ request, score, reason });
      }
    }

    if (matchResults.length === 0) {
      return new Response(
        JSON.stringify({ matches: 0, message: "No strong matches found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Sort by score descending
    matchResults.sort((a, b) => b.score - a.score);

    // 4. For each match, check consent, deduplicate, send WhatsApp, store notification
    const appUrl = Deno.env.get("APP_URL") ?? supabaseUrl;
    let sentCount = 0;
    const notificationsInserted: number[] = [];

    for (const match of matchResults) {
      // Check for existing notification (deduplication via UNIQUE constraint)
      const { data: existing } = await supabase
        .from("match_notifications")
        .select("id")
        .eq("book_id", book_id)
        .eq("user_id", match.request.user_id)
        .maybeSingle();

      if (existing) {
        continue; // Already notified for this book/user pair
      }

      // Fetch user's contact info (WhatsApp number + consent)
      const { data: contactInfo } = await supabase
        .from("user_contact_info")
        .select("*")
        .eq("user_id", match.request.user_id)
        .maybeSingle() as { data: ContactInfoRow | null };

      const hasConsent = contactInfo?.whatsapp_consent === true;
      const hasNumber = !!(contactInfo?.whatsapp_number);

      // Build the WhatsApp message
      const messageBody = buildWhatsAppMessage(book as BookRow, appUrl);

      let whatsappStatus = "skipped";
      let sendError: string | null = null;

      // Only send if user gave consent AND has a WhatsApp number
      if (hasConsent && hasNumber) {
        const result = await sendWhatsAppMessage(contactInfo!.whatsapp_number!, messageBody);
        if (result.success) {
          whatsappStatus = "sent";
          sentCount++;
        } else {
          whatsappStatus = "failed";
          sendError = result.error ?? null;
        }
      } else {
        whatsappStatus = "skipped";
        sendError = !hasConsent ? "No consent" : "No WhatsApp number";
      }

      // Store notification in history (deduplication is enforced by UNIQUE constraint)
      const { data: notif, error: insertErr } = await supabase
        .from("match_notifications")
        .insert({
          book_id: book_id,
          user_id: match.request.user_id,
          book_request_id: match.request.id,
          match_score: match.score,
          match_reason: match.reason,
          message_body: messageBody,
          whatsapp_status: whatsappStatus,
        })
        .select("id")
        .maybeSingle();

      if (insertErr) {
        console.error("[match-notify] Failed to insert notification:", insertErr.message);
      } else if (notif) {
        notificationsInserted.push(notif.id);
      }
    }

    return new Response(
      JSON.stringify({
        matches: matchResults.length,
        sent: sentCount,
        notifications: notificationsInserted.length,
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

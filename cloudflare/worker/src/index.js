const ALLOWED_ORIGINS = new Set([
  "https://a1codeverse.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
]);

const MAX_BODY_BYTES = 24 * 1024;

function responseJson(data, status = 200, origin = null) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
  }

  return new Response(status === 204 ? null : JSON.stringify(data), { status, headers });
}

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function isValidEmail(value) {
  return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidHttpsUrl(value) {
  if (!value) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");

    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return responseJson({ ok: false, error: "Origin not allowed." }, 403);
    }

    if (request.method === "OPTIONS") {
      return responseJson({ ok: true }, 204, origin);
    }

    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/api/health") {
      if (!env.DB) {
        return responseJson({
          ok: false,
          database: "not_bound",
          message: "The D1 binding named DB has not been configured."
        }, 503, origin);
      }

      try {
        const table = await env.DB.prepare(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'cake_orders'"
        ).first();

        if (!table) {
          return responseJson({
            ok: false,
            database: "connected",
            table: "missing",
            message: "The cake_orders table was not found."
          }, 503, origin);
        }

        return responseJson({
          ok: true,
          service: "anuradha-cakes-api",
          database: "connected",
          table: "cake_orders"
        }, 200, origin);
      } catch {
        return responseJson({
          ok: false,
          database: "error",
          message: "The database health check failed."
        }, 503, origin);
      }
    }

    if (request.method === "POST" && url.pathname === "/api/orders") {
      if (!env.DB) {
        return responseJson({
          ok: false,
          error: "The D1 database binding is not configured yet."
        }, 503, origin);
      }

      const contentType = request.headers.get("Content-Type") || "";
      if (!contentType.toLowerCase().includes("application/json")) {
        return responseJson({ ok: false, error: "Send the order as JSON." }, 415, origin);
      }

      const declaredLength = Number(request.headers.get("Content-Length") || 0);
      if (declaredLength > MAX_BODY_BYTES) {
        return responseJson({ ok: false, error: "Order details are too large." }, 413, origin);
      }

      let body;
      try {
        const raw = await request.text();
        if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
          return responseJson({ ok: false, error: "Order details are too large." }, 413, origin);
        }
        body = JSON.parse(raw);
      } catch {
        return responseJson({ ok: false, error: "Invalid JSON request." }, 400, origin);
      }

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return responseJson({ ok: false, error: "Invalid order details." }, 400, origin);
      }

      const customerName = cleanText(body.customer_name, 80);
      const phone = cleanText(body.phone, 24).replace(/[^\d+]/g, "");
      const email = cleanText(body.email, 120);
      const deliveryDate = cleanText(body.delivery_date, 40);
      const notes = cleanText(body.notes, 1500);
      const design = body.design ?? body.design_json;
      const designJson = typeof design === "string" ? design : JSON.stringify(design);
      const previewImageUrl = cleanText(body.preview_image_url, 2048);

      if (customerName.length < 2) {
        return responseJson({ ok: false, error: "Please provide the customer's name." }, 400, origin);
      }
      if (phone.replace(/\D/g, "").length < 7 || phone.replace(/\D/g, "").length > 15) {
        return responseJson({ ok: false, error: "Please provide a valid phone number." }, 400, origin);
      }
      if (!isValidEmail(email)) {
        return responseJson({ ok: false, error: "Please provide a valid email address." }, 400, origin);
      }
      if (!design || !designJson || designJson.length > 16000) {
        return responseJson({ ok: false, error: "Cake design details are missing or too large." }, 400, origin);
      }
      if (!isValidHttpsUrl(previewImageUrl)) {
        return responseJson({ ok: false, error: "Preview image must be an HTTPS URL." }, 400, origin);
      }

      try {
        const result = await env.DB.prepare(
          `INSERT INTO cake_orders
            (customer_name, phone, email, delivery_date, design_json, preview_image_url, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          customerName,
          phone,
          email || null,
          deliveryDate || null,
          designJson,
          previewImageUrl || null,
          notes || null
        ).run();

        return responseJson({
          ok: true,
          message: "Your cake enquiry has been received.",
          order_id: result.meta?.last_row_id ?? null,
          order_status: "New"
        }, 201, origin);
      } catch {
        return responseJson({
          ok: false,
          error: "The order could not be saved. Please try again."
        }, 500, origin);
      }
    }

    return responseJson({ ok: false, error: "Not found." }, 404, origin);
  }
};

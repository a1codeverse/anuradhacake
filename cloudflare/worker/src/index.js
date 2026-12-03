const ALLOWED_ORIGINS = new Set([
  "https://a1codeverse.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
]);

const MAX_BODY_BYTES = 24 * 1024;
const encoder = new TextEncoder();
const ORDER_STATUSES = new Set(["New", "Confirmed", "Preparing", "Ready for pickup", "Delivered", "Cancelled"]);

function responseJson(data, status = 200, origin = null) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
    headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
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



function base64UrlEncode(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function base64UrlDecode(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
function constantTimeEqual(expected, received) {
  const a = encoder.encode(String(expected));
  const b = encoder.encode(String(received));
  let difference = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) difference |= (a[i] || 0) ^ (b[i] || 0);
  return difference === 0;
}
async function importSessionKey(secret) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function createSessionToken(secret) {
  const payload = base64UrlEncode(encoder.encode(JSON.stringify({ sub: "owner", exp: Date.now() + 6 * 60 * 60 * 1000 })));
  const key = await importSessionKey(secret);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return payload + "." + base64UrlEncode(new Uint8Array(signature));
}
async function verifySession(request, secret) {
  const authorization = request.headers.get("Authorization") || "";
  if (!secret || !authorization.startsWith("Bearer ")) return false;
  const parts = authorization.slice(7).split(".");
  if (parts.length !== 2) return false;
  try {
    const key = await importSessionKey(secret);
    const valid = await crypto.subtle.verify("HMAC", key, base64UrlDecode(parts[1]), encoder.encode(parts[0]));
    if (!valid) return false;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
    return payload.sub === "owner" && Number(payload.exp) > Date.now();
  } catch { return false; }
}
async function readJsonBody(request, maxBytes = 8 * 1024) {
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > maxBytes) return { error: "Request is too large.", status: 413 };
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > maxBytes) return { error: "Request is too large.", status: 413 };
    return { data: JSON.parse(raw) };
  } catch { return { error: "Invalid JSON request.", status: 400 }; }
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


    if (request.method === "GET" && url.pathname === "/api/site-content") {
      if (!env.DB) return responseJson({ ok: false, error: "D1 database is not connected." }, 503, origin);
      try {
        const result = await env.DB.prepare(
          "SELECT content_type, content_id, payload_json, sort_order FROM site_content ORDER BY content_type, sort_order, content_id"
        ).all();
        const grouped = { products: [], banners: [], blogs: [] };
        for (const row of result.results || []) {
          if (!grouped[row.content_type]) continue;
          try {
            const payload = JSON.parse(row.payload_json || "{}");
            payload.id = payload.id || row.content_id;
            payload.sortOrder = Number(row.sort_order || 0);
            grouped[row.content_type].push(payload);
          } catch { /* Ignore one malformed CMS record instead of breaking the public site. */ }
        }
        const products = grouped.products.filter(item => item.active !== false);
        const banners = grouped.banners.filter(item => item.enabled !== false);
        const blogs = grouped.blogs.filter(item => item.status === "published");
        return responseJson({
          ok: true,
          products,
          heroBanners: banners.filter(item => item.slot === "hero"),
          seasonalBanners: banners.filter(item => item.slot === "seasonal"),
          blogs
        }, 200, origin);
      } catch {
        return responseJson({ ok: false, error: "Website content is not ready yet. Apply the site content migration first." }, 503, origin);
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


    if (request.method === "POST" && url.pathname === "/api/admin/login") {
      if (!env.ADMIN_PASSWORD || String(env.ADMIN_PASSWORD).length < 16 ||
          !env.SESSION_SECRET || String(env.SESSION_SECRET).length < 32) {
        return responseJson({ ok: false, error: "Owner login is not configured. Add ADMIN_PASSWORD and SESSION_SECRET as Worker secrets." }, 503, origin);
      }
      const contentType = request.headers.get("Content-Type") || "";
      if (!contentType.toLowerCase().includes("application/json")) {
        return responseJson({ ok: false, error: "Send login details as JSON." }, 415, origin);
      }
      const bodyResult = await readJsonBody(request, 2 * 1024);
      if (bodyResult.error) return responseJson({ ok: false, error: bodyResult.error }, bodyResult.status, origin);
      const password = typeof bodyResult.data?.password === "string" ? bodyResult.data.password : "";
      if (!password || password.length > 256 || !constantTimeEqual(env.ADMIN_PASSWORD, password)) {
        return responseJson({ ok: false, error: "Incorrect owner password." }, 401, origin);
      }
      try {
        const token = await createSessionToken(env.SESSION_SECRET);
        return responseJson({ ok: true, token, expires_in: 6 * 60 * 60, message: "Owner session created." }, 200, origin);
      } catch {
        return responseJson({ ok: false, error: "Could not create an owner session." }, 500, origin);
      }
    }

    if (url.pathname.startsWith("/api/admin/")) {
      const authorized = await verifySession(request, env.SESSION_SECRET);
      if (!authorized) return responseJson({ ok: false, error: "Owner session expired. Please sign in again." }, 401, origin);


      if (request.method === "GET" && url.pathname === "/api/admin/content") {
        if (!env.DB) return responseJson({ ok: false, error: "D1 database is not connected." }, 503, origin);
        try {
          const result = await env.DB.prepare(
            "SELECT content_type, content_id, payload_json, sort_order, updated_at FROM site_content ORDER BY content_type, sort_order, content_id"
          ).all();
          const items = (result.results || []).map(row => {
            let payload = {};
            try { payload = JSON.parse(row.payload_json || "{}"); } catch { payload = {}; }
            return {
              type: row.content_type,
              id: row.content_id,
              sortOrder: Number(row.sort_order || 0),
              updatedAt: row.updated_at,
              payload
            };
          });
          return responseJson({ ok: true, items }, 200, origin);
        } catch {
          return responseJson({ ok: false, error: "Website content table is missing. Apply the site content migration first." }, 503, origin);
        }
      }

      if (request.method === "POST" && url.pathname === "/api/admin/content") {
        if (!env.DB) return responseJson({ ok: false, error: "D1 database is not connected." }, 503, origin);
        const contentType = request.headers.get("Content-Type") || "";
        if (!contentType.toLowerCase().includes("application/json")) {
          return responseJson({ ok: false, error: "Send content as JSON." }, 415, origin);
        }
        const bodyResult = await readJsonBody(request, 28 * 1024);
        if (bodyResult.error) return responseJson({ ok: false, error: bodyResult.error }, bodyResult.status, origin);
        const body = bodyResult.data || {};
        const type = cleanText(body.type, 20);
        const id = cleanText(body.id, 80);
        const allowedTypes = new Set(["products", "banners", "blogs"]);
        if (!allowedTypes.has(type) || !/^[a-zA-Z0-9_-]{2,80}$/.test(id)) {
          return responseJson({ ok: false, error: "Invalid content type or ID." }, 400, origin);
        }
        if (!body.payload || typeof body.payload !== "object" || Array.isArray(body.payload)) {
          return responseJson({ ok: false, error: "Content payload must be an object." }, 400, origin);
        }
        const payloadJson = JSON.stringify({ ...body.payload, id });
        if (payloadJson.length > 24 * 1024) return responseJson({ ok: false, error: "Content is too large. Use an image URL instead of embedding a photo." }, 413, origin);
        const sortOrder = Number.isFinite(Number(body.sortOrder)) ? Math.trunc(Number(body.sortOrder)) : 0;
        try {
          await env.DB.prepare(
            "INSERT INTO site_content (content_type, content_id, payload_json, sort_order, updated_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP) ON CONFLICT(content_type, content_id) DO UPDATE SET payload_json = excluded.payload_json, sort_order = excluded.sort_order, updated_at = CURRENT_TIMESTAMP"
          ).bind(type, id, payloadJson, sortOrder).run();
          return responseJson({ ok: true, type, id, message: "Website content saved." }, 200, origin);
        } catch {
          return responseJson({ ok: false, error: "Could not save website content." }, 500, origin);
        }
      }

      const contentDeleteMatch = url.pathname.match(/^\/api\/admin\/content\/(products|banners|blogs)\/([a-zA-Z0-9_-]{2,80})$/);
      if (request.method === "DELETE" && contentDeleteMatch) {
        if (!env.DB) return responseJson({ ok: false, error: "D1 database is not connected." }, 503, origin);
        try {
          const result = await env.DB.prepare(
            "DELETE FROM site_content WHERE content_type = ? AND content_id = ?"
          ).bind(contentDeleteMatch[1], contentDeleteMatch[2]).run();
          if (!result.meta?.changes) return responseJson({ ok: false, error: "Content item not found." }, 404, origin);
          return responseJson({ ok: true, type: contentDeleteMatch[1], id: contentDeleteMatch[2] }, 200, origin);
        } catch {
          return responseJson({ ok: false, error: "Could not delete website content." }, 500, origin);
        }
      }

      if (request.method === "GET" && url.pathname === "/api/admin/orders") {
        if (!env.DB) return responseJson({ ok: false, error: "D1 database is not connected." }, 503, origin);
        const rawLimit = Number(url.searchParams.get("limit") || 100);
        const limit = Math.min(100, Math.max(1, Number.isFinite(rawLimit) ? Math.floor(rawLimit) : 100));
        try {
          const result = await env.DB.prepare(
            "SELECT id, customer_name, phone, email, delivery_date, design_json, preview_image_url, notes, order_status, created_at FROM cake_orders ORDER BY id DESC LIMIT ?"
          ).bind(limit).all();
          const orders = (result.results || []).map(row => {
            let design = {};
            try { design = JSON.parse(row.design_json || "{}"); }
            catch { design = { raw: row.design_json || "" }; }
            return { ...row, design };
          });
          return responseJson({ ok: true, orders }, 200, origin);
        } catch {
          return responseJson({ ok: false, error: "Could not load customer orders." }, 500, origin);
        }
      }

      const statusMatch = url.pathname.match(/^\/api\/admin\/orders\/(\d+)\/status$/);
      if (request.method === "PATCH" && statusMatch) {
        if (!env.DB) return responseJson({ ok: false, error: "D1 database is not connected." }, 503, origin);
        const contentType = request.headers.get("Content-Type") || "";
        if (!contentType.toLowerCase().includes("application/json")) {
          return responseJson({ ok: false, error: "Send the new status as JSON." }, 415, origin);
        }
        const bodyResult = await readJsonBody(request, 2 * 1024);
        if (bodyResult.error) return responseJson({ ok: false, error: bodyResult.error }, bodyResult.status, origin);
        const status = cleanText(bodyResult.data?.status, 40);
        if (!ORDER_STATUSES.has(status)) return responseJson({ ok: false, error: "Invalid order status." }, 400, origin);
        try {
          const result = await env.DB.prepare("UPDATE cake_orders SET order_status = ? WHERE id = ?")
            .bind(status, Number(statusMatch[1])).run();
          if (!result.meta?.changes) return responseJson({ ok: false, error: "Order not found." }, 404, origin);
          return responseJson({ ok: true, order_id: Number(statusMatch[1]), order_status: status }, 200, origin);
        } catch {
          return responseJson({ ok: false, error: "Could not update this order." }, 500, origin);
        }
      }
      return responseJson({ ok: false, error: "Admin endpoint not found." }, 404, origin);
    }

    return responseJson({ ok: false, error: "Not found." }, 404, origin);
  }
};

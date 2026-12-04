const ALLOWED_ORIGINS = new Set([
  "https://a1codeverse.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
]);

const encoder = new TextEncoder();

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
        const offerResult = await env.DB.prepare(
          "SELECT offer_id, payload_json, sort_order FROM site_offers ORDER BY sort_order, offer_id"
        ).all();
        const today = new Date().toISOString().slice(0, 10);
        const offers = (offerResult.results || []).flatMap(row => {
          try {
            const offer = JSON.parse(row.payload_json || "{}");
            offer.id = offer.id || row.offer_id;
            offer.sortOrder = Number(row.sort_order || 0);
            const inRange = (!offer.start || offer.start <= today) && (!offer.end || offer.end >= today);
            return offer.enabled !== false && inRange ? [offer] : [];
          } catch { return []; }
        });
        return responseJson({
          ok: true, products,
          heroBanners: banners.filter(item => item.slot === "hero"),
          seasonalBanners: banners.filter(item => item.slot === "seasonal"),
          offers, blogs
        }, 200, origin);
      } catch {
        return responseJson({ ok: false, error: "Website content is not ready yet. Apply the site content migration first." }, 503, origin);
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



      if (request.method === "POST" && url.pathname === "/api/admin/uploads") {
        const cloudName = cleanText(env.CLOUDINARY_CLOUD_NAME, 120);
        const apiKey = cleanText(env.CLOUDINARY_API_KEY, 120);
        const apiSecret = String(env.CLOUDINARY_API_SECRET || "");
        if (!cloudName || !apiKey || !apiSecret) {
          return responseJson({
            ok: false,
            error: "Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET as Worker variables/secrets."
          }, 503, origin);
        }

        const contentType = request.headers.get("Content-Type") || "";
        if (!contentType.toLowerCase().includes("multipart/form-data")) {
          return responseJson({ ok: false, error: "Choose an image file to upload." }, 415, origin);
        }
        let form;
        try { form = await request.formData(); } catch {
          return responseJson({ ok: false, error: "Could not read the uploaded image." }, 400, origin);
        }
        const file = form.get("file");
        if (!file || typeof file.arrayBuffer !== "function" || typeof file.size !== "number") {
          return responseJson({ ok: false, error: "Please choose an image file." }, 400, origin);
        }
        if (file.size < 1 || file.size > 8 * 1024 * 1024) {
          return responseJson({ ok: false, error: "Image must be smaller than 8 MB." }, 413, origin);
        }

        const extensions = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
          "image/gif": "gif",
          "image/avif": "avif"
        };
        const extension = extensions[file.type];
        if (!extension) {
          return responseJson({ ok: false, error: "Use a JPG, PNG, WEBP, GIF or AVIF image." }, 415, origin);
        }

        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const starts = (...values) => values.every((value, index) => bytes[index] === value);
          let signatureValid = false;
          if (file.type === "image/jpeg") signatureValid = starts(0xff, 0xd8, 0xff);
          if (file.type === "image/png") signatureValid = starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
          if (file.type === "image/webp") signatureValid = starts(0x52, 0x49, 0x46, 0x46) &&
            bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
          if (file.type === "image/gif") signatureValid =
            String.fromCharCode(...bytes.slice(0, 6)) === "GIF87a" ||
            String.fromCharCode(...bytes.slice(0, 6)) === "GIF89a";
          if (file.type === "image/avif") signatureValid =
            String.fromCharCode(...bytes.slice(4, 12)).startsWith("ftypavif") ||
            String.fromCharCode(...bytes.slice(4, 12)).startsWith("ftypavis");
          if (!signatureValid) {
            return responseJson({ ok: false, error: "The selected file does not match its image format." }, 415, origin);
          }

          const timestamp = String(Math.floor(Date.now() / 1000));
          const folder = "anuradha-cakes";
          const paramsToSign = "folder=" + folder + "&timestamp=" + timestamp + apiSecret;
          const digest = await crypto.subtle.digest("SHA-1", encoder.encode(paramsToSign));
          const signature = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");

          const cloudinaryForm = new FormData();
          cloudinaryForm.append("file", new Blob([bytes], { type: file.type }), "upload." + extension);
          cloudinaryForm.append("timestamp", timestamp);
          cloudinaryForm.append("folder", folder);
          cloudinaryForm.append("api_key", apiKey);
          cloudinaryForm.append("signature", signature);

          const uploadResponse = await fetch(
            "https://api.cloudinary.com/v1_1/" + encodeURIComponent(cloudName) + "/image/upload",
            { method: "POST", body: cloudinaryForm }
          );
          let uploadResult = {};
          try { uploadResult = await uploadResponse.json(); } catch {}
          if (!uploadResponse.ok || !uploadResult.secure_url) {
            const providerMessage = cleanText(uploadResult.error?.message || "", 240);
            return responseJson({
              ok: false,
              error: providerMessage || "Cloudinary could not upload this image. Please check the Cloudinary account and try again."
            }, 502, origin);
          }

          return responseJson({
            ok: true,
            url: uploadResult.secure_url,
            public_id: uploadResult.public_id || "",
            width: uploadResult.width || null,
            height: uploadResult.height || null,
            size: uploadResult.bytes || file.size,
            message: "Image uploaded successfully to Cloudinary."
          }, 201, origin);
        } catch {
          return responseJson({ ok: false, error: "Image upload failed. Please try again." }, 500, origin);
        }
      }

      if (request.method === "GET" && url.pathname === "/api/admin/content") {
        if (!env.DB) return responseJson({ ok: false, error: "D1 database is not connected." }, 503, origin);
        try {
          const result = await env.DB.prepare(
            "SELECT content_type, content_id, payload_json, sort_order, updated_at FROM site_content ORDER BY content_type, sort_order, content_id"
          ).all();
          const items = (result.results || []).map(row => {
            let payload = {};
            try { payload = JSON.parse(row.payload_json || "{}"); } catch { payload = {}; }
            return { type: row.content_type, id: row.content_id, sortOrder: Number(row.sort_order || 0), updatedAt: row.updated_at, payload };
          });
          const offerResult = await env.DB.prepare("SELECT offer_id, payload_json, sort_order, updated_at FROM site_offers ORDER BY sort_order, offer_id").all();
          for (const row of offerResult.results || []) {
            let payload = {};
            try { payload = JSON.parse(row.payload_json || "{}"); } catch { payload = {}; }
            items.push({type:"offers",id:row.offer_id,sortOrder:Number(row.sort_order||0),updatedAt:row.updated_at,payload});
          }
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
        const allowedTypes = new Set(["products", "banners", "blogs", "offers"]);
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
          if(type==="offers"){
            await env.DB.prepare("INSERT INTO site_offers (offer_id,payload_json,sort_order,updated_at) VALUES (?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(offer_id) DO UPDATE SET payload_json=excluded.payload_json,sort_order=excluded.sort_order,updated_at=CURRENT_TIMESTAMP").bind(id,payloadJson,sortOrder).run();
          }else{
            await env.DB.prepare("INSERT INTO site_content (content_type, content_id, payload_json, sort_order, updated_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP) ON CONFLICT(content_type, content_id) DO UPDATE SET payload_json = excluded.payload_json, sort_order = excluded.sort_order, updated_at = CURRENT_TIMESTAMP").bind(type, id, payloadJson, sortOrder).run();
          }
          return responseJson({ ok: true, type, id, message: type==="offers"?"Offer saved for the website.":"Website content saved." }, 200, origin);
        } catch {
          return responseJson({ ok: false, error: "Could not save website content." }, 500, origin);
        }
      }

      const contentDeleteMatch = url.pathname.match(/^\/api\/admin\/content\/(products|banners|blogs|offers)\/([a-zA-Z0-9_-]{2,80})$/);
      if (request.method === "DELETE" && contentDeleteMatch) {
        if (!env.DB) return responseJson({ ok: false, error: "D1 database is not connected." }, 503, origin);
        try {
          const isOffer=contentDeleteMatch[1]==="offers";
          const result=isOffer
            ? await env.DB.prepare("DELETE FROM site_offers WHERE offer_id = ?").bind(contentDeleteMatch[2]).run()
            : await env.DB.prepare("DELETE FROM site_content WHERE content_type = ? AND content_id = ?").bind(contentDeleteMatch[1],contentDeleteMatch[2]).run();
          if (!result.meta?.changes) return responseJson({ ok: false, error: "Content item not found." }, 404, origin);
          return responseJson({ ok: true, type: contentDeleteMatch[1], id: contentDeleteMatch[2] }, 200, origin);
        } catch {
          return responseJson({ ok: false, error: "Could not delete website content." }, 500, origin);
        }
      }

      return responseJson({ ok: false, error: "Admin endpoint not found." }, 404, origin);
    }

    return responseJson({ ok: false, error: "Not found." }, 404, origin);
  }
};

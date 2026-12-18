(() => {
  "use strict";

  const ROOT = "/anuradhacake/";
  const VERSION = "20261218-complete-fix4";
  const products = Array.isArray(window.CAKE_CATALOG_DATA) ? window.CAKE_CATALOG_DATA : [];
  const bySlug = (slug) => products.find((item) => item.slug === slug);

  function makePlaceholder(product, isHero) {
    const wrap = document.createElement("div");
    wrap.className = "catalog-photo-placeholder" + (isHero ? " catalog-photo-placeholder--hero" : "");
    wrap.setAttribute("role", "img");
    wrap.setAttribute("aria-label", (product?.name || "Cake") + " photo is being updated");
    wrap.style.cssText = [
      "box-sizing:border-box",
      "width:100%",
      "min-height:" + (isHero ? "260px" : "180px"),
      "aspect-ratio:" + (isHero ? "4 / 3" : "1 / 1"),
      "display:flex",
      "flex-direction:column",
      "align-items:center",
      "justify-content:center",
      "gap:10px",
      "padding:22px",
      "text-align:center",
      "background:linear-gradient(145deg,#fff8f0,#f4e4d9)",
      "color:#7b4a3c",
      "border:1px solid #ead8ca",
      "border-radius:14px"
    ].join(";");
    const icon = document.createElement("span");
    icon.textContent = "✦";
    icon.style.cssText = "font-size:28px;color:#b77a5d;line-height:1";
    const title = document.createElement("strong");
    title.textContent = product?.name || "Cake photo";
    title.style.cssText = "font-family:Georgia,serif;font-size:18px;font-weight:600";
    const note = document.createElement("small");
    note.textContent = "Photo being updated";
    note.style.cssText = "font-size:11px;letter-spacing:.08em;text-transform:uppercase";
    wrap.append(icon, title, note);
    return wrap;
  }

  function makeImage(product, isHero) {
    if (!product) return null;
    if (!product.image && product.spriteIndex != null) {
      const sprite = document.createElement("div");
      sprite.className = isHero ? "catalog-detail-photo__sprite" : "catalog-family-card__sprite";
      sprite.setAttribute("role", "img");
      sprite.setAttribute("aria-label", (product.name || "Cake") + " photo");
      sprite.style.backgroundPosition = ((product.spriteIndex % 5) * 25) + "% " + (Math.floor(product.spriteIndex / 5) * 25) + "%";
      return sprite;
    }
    if (!product.image) return makePlaceholder(product, isHero);

    const image = document.createElement("img");
    image.className = isHero ? "catalog-detail-photo__img" : "catalog-family-card__image";
    image.alt = product.name || "Anuradha’s Cakes cake photo";
    image.src = ROOT + product.image + "?v=" + VERSION;
    image.loading = isHero ? "eager" : "lazy";
    image.decoding = "async";
    image.fetchPriority = isHero ? "high" : "auto";
    image.sizes = "(max-width: 520px) 48vw, (max-width: 900px) 44vw, 30vw";
    image.style.objectFit = "contain";
    image.style.objectPosition = "center";
    image.style.maxWidth = "100%";
    image.addEventListener("error", () => {
      if (image.dataset.placeholderApplied === "1") return;
      image.dataset.placeholderApplied = "1";
      image.replaceWith(makePlaceholder(product, isHero));
    }, { once: true });
    return image;
  }

  const slug = window.location.pathname.split("/").filter(Boolean).pop();
  const currentProduct = bySlug(slug);
  const hero = document.querySelector(".catalog-detail-photo__sprite, .catalog-detail-photo__img, .customer-cake-product-photo img");

  if (hero && currentProduct) {
    const heroPhoto = makeImage(currentProduct, true);
    if (heroPhoto) hero.replaceWith(heroPhoto);
  }

  document.querySelectorAll(".catalog-family-card").forEach((card) => {
    const href = card.getAttribute("href") || "";
    const relatedProduct = bySlug(href.split("/").filter(Boolean).pop());
    if (!relatedProduct) return;
    const existing = card.querySelector(".catalog-family-card__sprite, .catalog-family-card__image");
    const photo = makeImage(relatedProduct, false);
    if (!photo) return;
    if (existing) existing.replaceWith(photo);
    else card.insertBefore(photo, card.firstChild);
  });

  document.querySelectorAll(".catalog-product-card").forEach((card) => {
    const link = card.querySelector('a[href*="/celebration-cakes/"]');
    const slug = link ? link.getAttribute("href").split("/").filter(Boolean).pop() : "";
    const product = bySlug(slug);
    if (product && !product.image && !card.querySelector("img, .catalog-photo-placeholder, .catalog-product-card__image--sprite")) {
      const heading = card.querySelector("h3");
      const placeholder = makePlaceholder(product, false);
      if (heading) card.insertBefore(placeholder, heading);
      else card.insertBefore(placeholder, card.firstChild);
    }
  });

  document.querySelectorAll(".catalog-product-card img").forEach((image) => {
    image.addEventListener("error", () => {
      const product = products.find((item) => item.name === image.alt);
      if (!product || image.dataset.placeholderApplied === "1") return;
      image.dataset.placeholderApplied = "1";
      image.replaceWith(makePlaceholder(product, false));
    }, { once: true });
  });
})();
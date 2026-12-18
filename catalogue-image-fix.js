(() => {
  "use strict";
  const ROOT = "/anuradhacake/";
  const VERSION = "20261218-user-photos-v1";
  const products = Array.isArray(window.CAKE_CATALOG_DATA) ? window.CAKE_CATALOG_DATA : [];
  const bySlug = (slug) => products.find((item) => item.slug === slug);
  function fallbackFor(product) {
    if (product && product.category === "chocolate") return "chocolate-drip-cake.webp";
    if (product && product.category === "specials") return "white-cherry-cake.jpeg";
    return "fruit-tea-cake.jpeg";
  }
  function makeImage(product, isHero) {
    if (!product) return null;
    const hasSprite = product.spriteIndex !== undefined && product.spriteIndex !== null && product.spriteIndex !== "";
    if (hasSprite) {
      const index = Number(product.spriteIndex);
      if (!Number.isInteger(index) || index < 0 || index > 24) return null;
      const tile = document.createElement("div");
      tile.className = isHero ? "catalog-detail-photo__sprite" : "catalog-family-card__sprite";
      tile.setAttribute("role", "img");
      tile.setAttribute("aria-label", product.name || "Anuradha’s Cakes cake photo");
      tile.style.backgroundPosition = ((index % 5) * 25) + "% " + (Math.floor(index / 5) * 25) + "%";
      tile.style.backgroundImage = "url('" + ROOT + "cake-photo-sprite-user-20261218.webp?v=" + VERSION + "')";
      return tile;
    }
    if (!product.image) return null;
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
      if (image.dataset.fallbackApplied === "1") return;
      image.dataset.fallbackApplied = "1";
      image.src = ROOT + fallbackFor(product) + "?v=" + VERSION;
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
})();
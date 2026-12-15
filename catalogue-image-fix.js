(() => {
  "use strict";
  const ROOT = "/anuradhacake/";
  const VERSION = "20261215-final-photo-fix-v9";
  const products = Array.isArray(window.CAKE_CATALOG_DATA) ? window.CAKE_CATALOG_DATA : [];
  const bySlug = (slug) => products.find((item) => item.slug === slug);

  function fallbackFor(product) {
    if (product && product.category === "chocolate") return "chocolate-drip-cake.webp";
    if (product && product.category === "specials") return "white-cherry-cake.jpeg";
    return "fruit-tea-cake.jpeg";
  }

  function wireFallback(image, product) {
    if (image.dataset.fallbackBound === "1") return image;
    image.dataset.fallbackBound = "1";
    image.addEventListener("error", () => {
      if (image.dataset.fallbackApplied === "1") return;
      image.dataset.fallbackApplied = "1";
      image.src = ROOT + fallbackFor(product) + "?v=" + VERSION;
    }, { once: true });
    return image;
  }

  function makeImage(product, className, isHero) {
    if (!product || !product.image) return null;
    const image = document.createElement("img");
    image.className = className;
    image.alt = product.name || "Anuradha’s Cakes cake photo";
    image.src = ROOT + product.image + "?v=" + VERSION;
    image.loading = isHero ? "eager" : "lazy";
    image.decoding = "async";
    image.fetchPriority = isHero ? "high" : "auto";
    image.sizes = "(max-width: 520px) 48vw, (max-width: 900px) 44vw, 30vw";
    image.style.objectFit = "contain";
    image.style.objectPosition = "center";
    image.style.maxWidth = "100%";
    return wireFallback(image, product);
  }

  // A failed catalogue image is replaced with a verified, full-size bakery photo.
  const slug = window.location.pathname.split("/").filter(Boolean).pop();
  const currentProduct = bySlug(slug);
  const hero = document.querySelector(".catalog-detail-photo__sprite, .catalog-detail-photo__img");
  if (hero && currentProduct) {
    const heroImage = makeImage(currentProduct, "catalog-detail-photo__img", true);
    if (heroImage) hero.replaceWith(heroImage);
  }

  // Rebuild all related-card thumbnails from the same product catalogue as the main page.
  document.querySelectorAll(".catalog-family-card").forEach((card) => {
    const href = card.getAttribute("href") || "";
    const relatedProduct = bySlug(href.split("/").filter(Boolean).pop());
    if (!relatedProduct) return;

    const existingImage = card.querySelector(".catalog-family-card__sprite, .catalog-family-card__image");
    const image = makeImage(relatedProduct, "catalog-family-card__image", false);
    if (!image) return;
    if (existingImage) existingImage.replaceWith(image);
    else card.insertBefore(image, card.firstChild);
  });

  // Catch any other broken content photos on this page, but never replace the logo.
  document.querySelectorAll("img").forEach((image) => {
    if (image.dataset.fallbackBound === "1" || /logo/i.test(image.alt || "") || /logo/i.test(image.src || "")) return;
    image.dataset.fallbackBound = "1";
    const card = image.closest(".catalog-family-card");
    const relatedProduct = card ? bySlug((card.getAttribute("href") || "").split("/").filter(Boolean).pop()) : currentProduct;
    wireFallback(image, relatedProduct);
  });
})();
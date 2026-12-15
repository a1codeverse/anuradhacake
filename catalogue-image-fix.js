(() => {
  "use strict";
  const ROOT = "/anuradhacake/";
  const VERSION = "20261215-hd-images-v6";
  const products = Array.isArray(window.CAKE_CATALOG_DATA) ? window.CAKE_CATALOG_DATA : [];
  const bySlug = (slug) => products.find((item) => item.slug === slug);

  function safeImage(product, className, isHero) {
    if (!product || !product.image) return null;
    const image = document.createElement("img");
    image.className = className;
    image.alt = product.name || "Anuradha’s Cakes cake photo";
    image.src = ROOT + product.image + "?v=" + VERSION;
    image.loading = isHero ? "eager" : "lazy";
    image.decoding = "async";
    image.fetchPriority = isHero ? "high" : "auto";
    image.sizes = "(max-width: 520px) 48vw, (max-width: 900px) 42vw, 30vw";

    image.addEventListener("error", () => {
      if (image.dataset.fallbackApplied === "1") return;
      image.dataset.fallbackApplied = "1";
      const fallback = product.category === "chocolate"
        ? "chocolate-drip-cake.webp"
        : product.category === "specials"
          ? "white-cherry-cake.jpeg"
          : "pink-floral-cake.webp";
      image.src = ROOT + fallback + "?v=" + VERSION;
    }, { once: true });

    return image;
  }

  const slug = window.location.pathname.split("/").filter(Boolean).pop();
  const currentProduct = bySlug(slug);
  const hero = document.querySelector(".catalog-detail-photo__sprite, .catalog-detail-photo__img");
  if (hero && currentProduct) {
    const heroImage = safeImage(currentProduct, "catalog-detail-photo__img", true);
    if (heroImage) hero.replaceWith(heroImage);
  }

  document.querySelectorAll(".catalog-family-card").forEach((card) => {
    const href = card.getAttribute("href") || "";
    const relatedProduct = bySlug(href.split("/").filter(Boolean).pop());
    if (!relatedProduct) return;

    const existingImage = card.querySelector(".catalog-family-card__sprite, .catalog-family-card__image");
    const image = safeImage(relatedProduct, "catalog-family-card__image", false);
    if (!image) return;
    if (existingImage) existingImage.replaceWith(image);
    else card.insertBefore(image, card.firstChild);
  });
})();
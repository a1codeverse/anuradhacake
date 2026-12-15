(() => {
  "use strict";
  const ROOT = "/anuradhacake/";
  const VERSION = "20261215-photo-fix-v6";
  const products = Array.isArray(window.CAKE_CATALOG_DATA) ? window.CAKE_CATALOG_DATA : [];
  const bySlug = (slug) => products.find((item) => item.slug === slug);
  const fallback = ROOT + "cake-base-photo.webp?v=" + VERSION;
  const makeImage = (product, className) => {
    const image = document.createElement("img");
    image.className = className;
    image.alt = product?.name || "Cake photo";
    image.loading = "eager";
    image.decoding = "async";
    image.fetchPriority = "high";
    image.src = product?.image ? ROOT + product.image + "?v=" + VERSION : fallback;
    image.addEventListener("error", () => {
      if (image.dataset.fallback === "1") return;
      image.dataset.fallback = "1";
      image.src = fallback;
    }, { once: true });
    return image;
  };

  const slug = window.location.pathname.split("/").filter(Boolean).pop();
  const currentProduct = bySlug(slug);
  const hero = document.querySelector(".catalog-detail-photo__sprite, .catalog-detail-photo__img");
  if (hero) hero.replaceWith(makeImage(currentProduct, "catalog-detail-photo__img"));

  document.querySelectorAll(".catalog-family-card").forEach((card) => {
    const href = card.getAttribute("href") || "";
    const relatedProduct = bySlug(href.split("/").filter(Boolean).pop());
    const existingImage = card.querySelector(".catalog-family-card__sprite, .catalog-family-card__image");
    const image = makeImage(relatedProduct, "catalog-family-card__image");
    if (existingImage) existingImage.replaceWith(image);
    else card.insertBefore(image, card.firstChild);
  });
})();
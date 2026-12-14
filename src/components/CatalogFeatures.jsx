import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { readStorage } from "../utils/storage.js";
import { CompareButton, CompareDock } from "./Compare.jsx";
import QuickView from "./QuickView.jsx";
import RecentlyViewed from "./RecentlyViewed.jsx";
import Pagination from "./Pagination.jsx";

function getProductsFromPage() {
  const cards = [...document.querySelectorAll("#catalogGrid .product-card")];

  return cards.map((card, index) => {
    const link = card.querySelector(".product-image");
    const image = card.querySelector("img");
    const title = card.querySelector("h3")?.textContent.trim()
      || card.dataset.name
      || "Товар";
    const id = card.dataset.id
      || card.querySelector("[data-add]")?.dataset.add
      || `product-${index}`;

    card.dataset.id = id;

    return {
      id,
      title,
      price: Number(card.dataset.price || 0),
      category: card.dataset.category || "Дом",
      image: image?.src || "",
      alt: image?.alt || title,
      href: link?.getAttribute("href") || `product.html?item=${id}`,
    };
  });
}

// Функции 1, 2, 3 и 7. React-логика каталога.
export default function CatalogFeatures() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [filteredCount, setFilteredCount] = useState(0);
  const pageSize = 6;

  useEffect(() => {
    const catalogProducts = getProductsFromPage();
    setProducts(catalogProducts);
    setFilteredCount(catalogProducts.length);

    catalogProducts.forEach((product) => {
      const card = document.querySelector(
        `#catalogGrid .product-card[data-id="${CSS.escape(product.id)}"]`
      );

      if (!card || card.querySelector(".kr5-react-actions-mount")) return;

      const mount = document.createElement("div");
      mount.className = "kr5-react-actions-mount";
      card.append(mount);
      // Кнопки карточки монтируются как React-компонент.
      createRoot(mount).render(<CompareButton product={product} />);
    });
  }, []);

  useEffect(() => {
    const resetPage = () => {
      setPage(1);
      window.setTimeout(() => {
        const visible = [...document.querySelectorAll("#catalogGrid .product-card")]
          .filter((card) => card.dataset.kr5FilteredOut !== "true");
        setFilteredCount(visible.length);
      }, 0);
    };

    document.addEventListener("change", resetPage);
    document.addEventListener("input", resetPage);

    return () => {
      document.removeEventListener("change", resetPage);
      document.removeEventListener("input", resetPage);
    };
  }, []);

  useEffect(() => {
    const grid = document.getElementById("catalogGrid");
    if (!grid) return;

    const cards = [...grid.querySelectorAll(".product-card")];
    const filteredCards = cards.filter(
      (card) => card.dataset.kr5FilteredOut !== "true"
    );
    const totalPages = Math.max(1, Math.ceil(filteredCards.length / pageSize));

    cards.forEach((card) => {
      card.hidden = true;
    });

    filteredCards.forEach((card, index) => {
      card.hidden = index < (page - 1) * pageSize || index >= page * pageSize;
    });

    setPage((currentPage) => Math.min(currentPage, totalPages));
  }, [page, products]);

  return (
    <>
      <Pagination count={filteredCount} page={page} setPage={setPage} />
      <CompareDock products={products} />
      <QuickView />
      <RecentlyViewed items={readStorage("domaRecentlyViewed", [])} />
    </>
  );
}

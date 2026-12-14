import { useEffect, useState } from "react";
import { formatMoney } from "../utils/storage.js";

// Функция 3. Модальное окно быстрого просмотра товара.
export default function QuickView() {
  const [product, setProduct] = useState(null);

  useEffect(() => {
    const openModal = (event) => setProduct(event.detail);
    window.addEventListener("doma-quick-view", openModal);
    return () => window.removeEventListener("doma-quick-view", openModal);
  }, []);

  useEffect(() => {
    if (!product) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setProduct(null);
    };

    window.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [product]);

  if (!product) return null;

  function addToCart() {
    const button = document.querySelector(
      `[data-add="${CSS.escape(product.id)}"]`
    );
    button?.click();
    setProduct(null);
  }

  return (
    <div
      className="kr5-modal is-open"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setProduct(null);
      }}
    >
      <div className="kr5-modal-card" role="dialog" aria-modal="true">
        <button className="kr5-modal-close" onClick={() => setProduct(null)}>
          ×
        </button>
        <div className="kr5-quick-layout">
          <img src={product.image} alt={product.alt} />
          <div>
            <span className="eyebrow">{product.category}</span>
            <h2>{product.title}</h2>
            <p className="kr5-quick-price">{formatMoney(product.price)}</p>
            <p>Посмотри товар подробнее или добавь его в корзину.</p>
            <div className="kr5-quick-actions">
              <button className="btn btn-lime" onClick={addToCart}>
                Добавить в корзину +
              </button>
              <a className="btn btn-outline" href={product.href}>Подробнее</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

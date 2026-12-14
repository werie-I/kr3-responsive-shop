import { formatMoney } from "../utils/storage.js";

// Функция 2. Горизонтальный список недавно просмотренных товаров.
export default function RecentlyViewed({ items }) {
  if (!items.length) return null;

  return (
    <section className="kr5-panel kr5-recent-section">
      <div className="kr5-panel-head">
        <div>
          <span className="eyebrow">ТВОЯ ИСТОРИЯ</span>
          <h2>Недавно просмотренные</h2>
        </div>
        <span className="kr5-recent-count">{items.length} товаров</span>
      </div>

      <div className="kr5-recent-grid">
        {items.map((product) => (
          <a className="kr5-recent-card" key={product.id} href={product.href}>
            <img src={product.image} alt={product.alt} />
            <span>{product.title}</span>
            <b>{formatMoney(product.price)}</b>
          </a>
        ))}
      </div>
    </section>
  );
}

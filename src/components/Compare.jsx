import { useEffect, useState } from "react";
import { readStorage, saveStorage, formatMoney, showToast } from "../utils/storage.js";

// Функция 1. Кнопки сравнения в карточках товаров.
export function CompareButton({ product }) {
  const [selected, setSelected] = useState(
    readStorage("domaCompare", []).includes(product.id)
  );

  function toggleCompare() {
    let ids = readStorage("domaCompare", []);

    if (ids.includes(product.id)) {
      ids = ids.filter((id) => id !== product.id);
    } else if (ids.length < 3) {
      ids.push(product.id);
    } else {
      showToast("Можно сравнить не более трёх товаров");
      return;
    }

    saveStorage("domaCompare", ids);
    setSelected(ids.includes(product.id));
    window.dispatchEvent(new Event("doma-compare-change"));
  }

  function openQuickView() {
    window.dispatchEvent(
      new CustomEvent("doma-quick-view", { detail: product })
    );
  }

  return (
    <div className="kr5-react-actions">
      <button
        className={`kr5-compare-button ${selected ? "is-selected" : ""}`}
        onClick={toggleCompare}
      >
        {selected ? "В сравнении ✓" : "Сравнить"}
      </button>
      <button className="kr5-quick-button" onClick={openQuickView}>
        Быстрый просмотр
      </button>
    </div>
  );
}

// Функция 1. Компактная панель сравнения выбранных товаров.
export function CompareDock({ products }) {
  const [ids, setIds] = useState(readStorage("domaCompare", []));
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const update = () => setIds(readStorage("domaCompare", []));
    window.addEventListener("doma-compare-change", update);
    return () => window.removeEventListener("doma-compare-change", update);
  }, []);

  const chosenProducts = products.filter((product) => ids.includes(product.id));

  if (chosenProducts.length === 0) return null;

  function updateCompare(nextIds) {
    saveStorage("domaCompare", nextIds);
    setIds(nextIds);
    window.dispatchEvent(new Event("doma-compare-change"));
  }

  return (
    <section className={`kr5-compare-dock ${expanded ? "is-expanded" : ""}`}>
      <div className="kr5-dock-bar">
        <strong>Сравнение <span>{chosenProducts.length}/3</span></strong>
        <div className="kr5-dock-actions">
          <button onClick={() => setExpanded(!expanded)}>
            {expanded ? "Свернуть" : "Открыть"}
          </button>
          <button onClick={() => updateCompare([])}>Очистить</button>
        </div>
      </div>

      {expanded && (
        <div className="kr5-compare-grid">
          {chosenProducts.map((product) => (
            <article className="kr5-compare-item" key={product.id}>
              <img src={product.image} alt={product.alt} />
              <strong>{product.title}</strong>
              <span>{product.category}</span>
              <b>{formatMoney(product.price)}</b>
              <button
                onClick={() => updateCompare(ids.filter((id) => id !== product.id))}
              >
                Убрать
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

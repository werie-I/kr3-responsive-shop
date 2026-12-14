import { useState } from "react";
import { formatMoney } from "../utils/storage.js";

// Функция 5. Демонстрационный калькулятор доставки.
export default function DeliveryCalculator() {
  const [city, setCity] = useState("");
  const [orderAmount, setOrderAmount] = useState("6000");
  const [deliveryType, setDeliveryType] = useState("courier");
  const [result, setResult] = useState("Заполни данные, чтобы увидеть расчёт.");

  function calculate(event) {
    event.preventDefault();
    const amount = Number(orderAmount);
    if (!city.trim() || amount < 0) return;

    const cost = deliveryType === "pickup"
      ? 0
      : deliveryType === "large"
        ? 1200
        : amount >= 5000 ? 0 : 490;
    const days = deliveryType === "pickup"
      ? "1–2 дня"
      : city.toLowerCase().includes("моск") ? "1–3 дня" : "3–7 дней";

    setResult(`${city}: ${cost ? formatMoney(cost) : "бесплатно"} · ориентировочный срок ${days}.`);
  }

  return (
    <section className="kr5-panel container">
      <span className="eyebrow">РАСЧЁТ ДОСТАВКИ</span>
      <h2>Узнай ориентировочную стоимость</h2>
      <form className="kr5-form" onSubmit={calculate}>
        <label>
          Город
          <input required value={city} onChange={(event) => setCity(event.target.value)} placeholder="Например, Москва" />
        </label>
        <label>
          Сумма заказа, ₽
          <input type="number" min="0" required value={orderAmount} onChange={(event) => setOrderAmount(event.target.value)} />
        </label>
        <label>
          Способ получения
          <select value={deliveryType} onChange={(event) => setDeliveryType(event.target.value)}>
            <option value="courier">Курьер</option>
            <option value="pickup">Самовывоз</option>
            <option value="large">Крупногабаритная доставка</option>
          </select>
        </label>
        <button className="btn btn-lime">Рассчитать</button>
      </form>
      <p className="kr5-result" aria-live="polite">{result}</p>
      <small>Расчёт демонстрационный; окончательные условия согласуются с магазином.</small>
    </section>
  );
}

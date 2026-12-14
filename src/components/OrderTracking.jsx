import { useState } from "react";

// Функция 8. Демонстрационное отслеживание заказа.
export default function OrderTracking() {
  const [orderNumber, setOrderNumber] = useState("");
  const [result, setResult] = useState("");
  const [hasError, setHasError] = useState(false);

  function checkOrder(event) {
    event.preventDefault();
    const normalizedNumber = orderNumber.trim().toUpperCase();

    if (!/^DOMA-2026-\d{3}$/.test(normalizedNumber)) {
      setHasError(true);
      setResult("Заказ не найден. Проверь номер: пример DOMA-2026-001.");
      return;
    }

    setHasError(false);
    setResult(normalizedNumber);
  }

  const stages = [
    "Заказ принят",
    "Собирается на складе",
    "Передан в доставку",
    "Доставлен",
  ];

  return (
    <section className="kr5-panel container">
      <span className="eyebrow">ЛИЧНЫЙ КОНТРОЛЬ</span>
      <h2>Отследить заказ</h2>
      <form className="kr5-form" onSubmit={checkOrder}>
        <label>
          Номер заказа
          <input required value={orderNumber} onChange={(event) => setOrderNumber(event.target.value)} placeholder="Например, DOMA-2026-001" />
        </label>
        <button className="btn btn-lime">Проверить статус</button>
      </form>

      {result && (hasError ? (
        <p className="kr5-track-result is-error">{result}</p>
      ) : (
        <div className="kr5-track-result">
          <b>{result}</b>
          <ol className="kr5-timeline">
            {stages.map((stage, index) => (
              <li className={index <= (result.endsWith("001") ? 2 : 1) ? "is-done" : ""} key={stage}>
                {stage}
              </li>
            ))}
          </ol>
          <small>Демонстрационный статус для учебного проекта.</small>
        </div>
      ))}
    </section>
  );
}

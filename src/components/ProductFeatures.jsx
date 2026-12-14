import { useEffect, useState } from "react";
import { readStorage, saveStorage, formatMoney, showToast } from "../utils/storage.js";

// Функции 2, 4 и 6. История, варианты товара, отзывы и оценки.
export default function ProductFeatures() {
  const productId = new URLSearchParams(window.location.search).get("item") || "forma";
  const name = document.getElementById("detailName")?.textContent.trim() || "Ваза Forma";
  const priceElement = document.getElementById("detailPrice");
  const basePrice = Number((priceElement?.textContent || "2490").replace(/[^0-9]/g, "")) || 2490;
  const image = document.getElementById("detailImage");

  const [variantPrice, setVariantPrice] = useState(0);
  const [reviews, setReviews] = useState(
    readStorage("domaReviews", []).filter((review) => review.productId === productId)
  );
  const [person, setPerson] = useState("");
  const [rating, setRating] = useState("5");
  const [reviewText, setReviewText] = useState("");

  useEffect(() => {
    const history = readStorage("domaRecentlyViewed", [])
      .filter((product) => product.id !== productId);

    history.unshift({
      id: productId,
      title: name,
      price: basePrice,
      category: document.getElementById("detailCategory")?.textContent.trim() || "Декор",
      image: image?.src || "",
      alt: image?.alt || name,
      href: window.location.pathname + window.location.search,
    });

    saveStorage("domaRecentlyViewed", history.slice(0, 6));
  }, [productId, name, basePrice, image]);

  useEffect(() => {
    if (priceElement) priceElement.textContent = formatMoney(basePrice + variantPrice);
  }, [basePrice, priceElement, variantPrice]);

  function submitReview(event) {
    event.preventDefault();

    if (person.trim().length < 2 || reviewText.trim().length < 5) {
      showToast("Заполни имя и отзыв");
      return;
    }

    const allReviews = readStorage("domaReviews", []);
    allReviews.push({
      productId,
      name: person.trim(),
      rating: Number(rating),
      text: reviewText.trim(),
      createdAt: new Date().toISOString(),
    });

    saveStorage("domaReviews", allReviews);
    setReviews(allReviews.filter((review) => review.productId === productId));
    setPerson("");
    setReviewText("");
    showToast("Отзыв сохранён");
  }

  return (
    <>
      <section className="kr5-panel kr5-variants container">
        <label>
          Цвет / отделка
          <select value={variantPrice} onChange={(event) => setVariantPrice(Number(event.target.value))}>
            <option value="0">Натуральный</option>
            <option value="150">Молочный (+150 ₽)</option>
            <option value="250">Графит (+250 ₽)</option>
          </select>
        </label>
        <p>Цена с выбранным вариантом: {formatMoney(basePrice + variantPrice)}</p>
      </section>

      <section className="kr5-panel container">
        <div className="kr5-panel-head">
          <h2>Отзывы о товаре</h2>
          <b>{reviews.length} отзыв(ов)</b>
        </div>

        <div className="kr5-review-list">
          {reviews.length ? reviews.map((review, index) => (
            <article className="kr5-review" key={`${review.createdAt}-${index}`}>
              <b>{review.name}</b>{" "}
              <span>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
              <p>{review.text}</p>
            </article>
          )) : <p>Пока нет отзывов. Стань первым!</p>}
        </div>

        <form className="kr5-form" onSubmit={submitReview}>
          <label>
            Твоё имя
            <input required maxLength="40" value={person} onChange={(event) => setPerson(event.target.value)} />
          </label>
          <label>
            Оценка
            <select value={rating} onChange={(event) => setRating(event.target.value)}>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="kr5-review-text">
            Отзыв
            <textarea required minLength="5" maxLength="500" value={reviewText} onChange={(event) => setReviewText(event.target.value)} />
          </label>
          <button className="btn btn-lime">Опубликовать отзыв</button>
        </form>
      </section>
    </>
  );
}

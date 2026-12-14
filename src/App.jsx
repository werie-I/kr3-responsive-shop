import { useEffect } from "react";
import CatalogFeatures from "./components/CatalogFeatures.jsx";
import ProductFeatures from "./components/ProductFeatures.jsx";
import DeliveryCalculator from "./components/DeliveryCalculator.jsx";
import OrderTracking from "./components/OrderTracking.jsx";
import RecentlyViewed from "./components/RecentlyViewed.jsx";
import { readStorage } from "./utils/storage.js";

// Определяем HTML-страницу и показываем на ней нужные React-компоненты.
export default function App() {
  const page = document.body.dataset.page;
  const root = document.getElementById("kr5-react-root");

  useEffect(() => {
    if (!root) return;

    if (page === "catalog") {
      const toolbar = document.querySelector(".catalog-toolbar");
      if (toolbar) toolbar.after(root);
    } else if (page === "product") {
      document.querySelector("main")?.append(root);
    } else if (page === "delivery") {
      const faq = document.querySelector(".delivery-faq-section");
      if (faq) faq.before(root);
    } else if (page === "order") {
      const promo = document.querySelector("#promoForm")?.closest("section");
      if (promo) promo.after(root);
    } else if (page === "home") {
      document.querySelector("main")?.append(root);
    }
  }, [page, root]);

  if (page === "catalog") return <CatalogFeatures />;
  if (page === "product") return <ProductFeatures />;
  if (page === "delivery") return <DeliveryCalculator />;
  if (page === "order") return <OrderTracking />;
  if (page === "home") {
    return <RecentlyViewed items={readStorage("domaRecentlyViewed", [])} />;
  }

  return null;
}

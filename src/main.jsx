import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "../css/kr5.css";

// Точка входа React-приложения DOMA.
const reactRootElement = document.getElementById("kr5-react-root");

if (reactRootElement) {
  createRoot(reactRootElement).render(<App />);
}

import { createRoot } from "react-dom/client";
import { page } from "./site";
const parts = location.pathname.split("/").filter(Boolean);
const route = ["auto-soin", "challenge", "aide", "communaute"].includes(
  parts[1],
)
  ? parts.join("/")
  : "espace";
createRoot(document.querySelector("#root")).render(page(route));

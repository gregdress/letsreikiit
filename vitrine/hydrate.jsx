import { hydrateRoot } from "react-dom/client";
import { page } from "./site";
const root = document.querySelector("#app");
hydrateRoot(root, page(root.dataset.route));

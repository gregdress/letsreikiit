import "./base.css";
import { ReikiPageContent } from "./PageContent";
export { pageTitles } from "./Website";
export function page(route) {
  return <ReikiPageContent base="" slug={route.split("/").filter(Boolean)} />;
}

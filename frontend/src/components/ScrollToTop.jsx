import { useEffect } from "react";
import { useLocation } from "react-router";

/**
 * ScrollToTop ensures that whenever the route / pathname changes,
 * the window and all scrollable page containers are scrolled to the top (0, 0).
 */
export default function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    // 1. Scroll window and document elements to top immediately
    window.scrollTo(0, 0);
    if (document.documentElement) {
      document.documentElement.scrollTop = 0;
    }
    if (document.body) {
      document.body.scrollTop = 0;
    }

    // 2. Scroll any inner main / overflow containers to top
    const scrollContainers = document.querySelectorAll(
      "main, .overflow-y-auto, .overflow-auto, #root > div"
    );
    scrollContainers.forEach((el) => {
      if (el && typeof el.scrollTo === "function") {
        el.scrollTo({ top: 0, left: 0, behavior: "instant" });
      } else if (el) {
        el.scrollTop = 0;
      }
    });

    // 3. Fallback check with requestAnimationFrame to catch post-render reflows
    const rafId = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      scrollContainers.forEach((el) => {
        if (el) el.scrollTop = 0;
      });
    });

    return () => cancelAnimationFrame(rafId);
  }, [pathname, search]);

  return null;
}

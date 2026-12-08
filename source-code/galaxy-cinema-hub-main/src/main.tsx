import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { patchFetchForNgrok } from "./lib/ngrok-fetch";

// Ensure API calls to a free ngrok tunnel bypass ngrok's browser warning page.
patchFetchForNgrok();

// Global Scroll-Lock Shift Protector: Prevents any library from shifting the layout
if (typeof window !== "undefined") {
  const resetBodyScrollShift = () => {
    if (document.body.hasAttribute("data-scroll-locked")) {
      if (document.body.style.marginRight !== "0px") {
        document.body.style.setProperty("margin-right", "0px", "important");
      }
      if (document.body.style.paddingRight !== "0px") {
        document.body.style.setProperty("padding-right", "0px", "important");
      }
      if (document.body.style.getPropertyValue("--removed-body-scroll-bar-size") !== "0px") {
        document.body.style.setProperty("--removed-body-scroll-bar-size", "0px", "important");
      }
    } else {
      if (document.body.style.marginRight === "0px") {
        document.body.style.removeProperty("margin-right");
      }
      if (document.body.style.paddingRight === "0px") {
        document.body.style.removeProperty("padding-right");
      }
    }
  };

  const observer = new MutationObserver(() => {
    resetBodyScrollShift();
  });

  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-scroll-locked", "style"],
  });
}

createRoot(document.getElementById("root")!).render(<App />);

import { createRoot } from "react-dom/client";
import "@fontsource-variable/anek-latin/wdth.css";
import "@fontsource-variable/anek-telugu/wdth.css";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);

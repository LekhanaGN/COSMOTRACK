
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import MissionProvider from "./context/MissionContext";

import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <MissionProvider>
      <App />
    </MissionProvider>
  </BrowserRouter>
);

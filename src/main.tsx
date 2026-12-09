import * as React from "react";
import { createRoot } from "react-dom/client";

import App from "./fleetDispatchHub/App";
import { demoDataAdapter } from "./mock-data";
import "./styles/tailwind.css";

const mount = document.getElementById("root");

if (!mount) {
  throw new Error("Demo root element was not found.");
}

createRoot(mount).render(
  <React.StrictMode>
    <App dataAdapter={demoDataAdapter} />
  </React.StrictMode>
);

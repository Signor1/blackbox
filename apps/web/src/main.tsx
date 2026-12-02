import React from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { ConsoleLayout } from "./pages/ConsoleLayout";
import { KeyringPage } from "./pages/KeyringPage";
import { Landing } from "./pages/Landing";
import { TrailPage } from "./pages/TrailPage";
import "./styles.css";

const router = createBrowserRouter([
  { path: "/", element: <Landing /> },
  {
    path: "/console",
    element: <ConsoleLayout />,
    children: [
      { index: true, element: <TrailPage /> },
      { path: "keyring", element: <KeyringPage /> },
    ],
  },
]);

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root not found");

createRoot(container).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);

import React from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";

import { Landing } from "./pages/Landing";
import { NotFound } from "./pages/NotFound";
import "./styles.css";

const router = createBrowserRouter([
  { path: "/", element: <Landing /> },
  { path: "*", element: <NotFound /> },
  {
    path: "/console",
    lazy: async () => ({ Component: (await import("./pages/ConsoleLayout")).ConsoleLayout }),
    children: [
      { index: true, lazy: async () => ({ Component: (await import("./pages/TrailPage")).TrailPage }) },
      { path: "keyring", lazy: async () => ({ Component: (await import("./pages/KeyringPage")).KeyringPage }) },
      { path: "integrate", lazy: async () => ({ Component: (await import("./pages/IntegratePage")).IntegratePage }) },
    ],
  },
]);

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root not found");

createRoot(container).render(
  <React.StrictMode>
    <RouterProvider router={router} />
    <Toaster theme="dark" position="bottom-right" toastOptions={{ style: { background: "#161e2e", border: "none", color: "#dce3ee", fontFamily: "Montserrat, sans-serif" } }} />
  </React.StrictMode>,
);

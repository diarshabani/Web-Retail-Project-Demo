import { createElement } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import DashboardLayout from "./components/DashboardLayout";
import InventoryList from "./components/InventoryList";
import PlaceholderPage from "./components/PlaceholderPage";
import NotFound from "./components/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: DashboardLayout,
    children: [
      {
        index: true,
        element: createElement(Navigate, { to: "dashboard", replace: true }),
      },
      {
        path: "dashboard",
        element: createElement(PlaceholderPage, { title: "Dashboard" }),
      },
      { path: "inventory", Component: InventoryList },
      {
        path: "customers",
        element: createElement(PlaceholderPage, { title: "Customers" }),
      },
      {
        path: "analytics",
        element: createElement(PlaceholderPage, { title: "Analytics" }),
      },
      {
        path: "settings",
        element: createElement(PlaceholderPage, { title: "Settings" }),
      },
      { path: "*", Component: NotFound },
    ],
  },
]);

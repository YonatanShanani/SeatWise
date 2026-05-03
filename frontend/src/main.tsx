import { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";

const SeatMapPage = lazy(() => import("@/pages/SeatMapPage"));
const CheckoutPage = lazy(() => import("@/pages/CheckoutPage"));
const ConfirmationPage = lazy(() => import("@/pages/ConfirmationPage"));
const ReservationsPage = lazy(() => import("@/pages/ReservationsPage"));

const router = createBrowserRouter([
  { path: "/", element: <SeatMapPage /> },
  { path: "/checkout", element: <CheckoutPage /> },
  { path: "/confirmation", element: <ConfirmationPage /> },
  { path: "/reservations", element: <ReservationsPage /> },
]);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1 },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-screen bg-pageBg text-gray-400">
          Loading…
        </div>
      }
    >
      <RouterProvider router={router} />
    </Suspense>
  </QueryClientProvider>
);

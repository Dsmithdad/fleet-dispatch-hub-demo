import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { useState } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import type { ISharePointDataAdapter } from "../data/ISharePointDataAdapter";
import { ToastProvider } from "./components/toaster";
import { DataAdapterProvider } from "./lib/data-adapter-context";
import DashboardPage from "./pages/dashboard";
import DispatchBoardPage from "./pages/index";
import Layout from "./pages/_layout";
import NotFoundPage from "./pages/not-found";
import NotificationsPage from "./pages/notifications";
import ForemenPage from "./pages/foremen";
import VehiclesPage from "./pages/vehicles";

export default function App({
  dataAdapter,
}: {
  dataAdapter: ISharePointDataAdapter;
}): JSX.Element {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 10 * 60 * 1000,
            retry: false,
            refetchOnWindowFocus: false,
            retryOnMount: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <DataAdapterProvider adapter={dataAdapter}>
        <MemoryRouter>
          <div className="fleetDispatchHubRoot">
            <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-950">
              Public demo — synthetic sample data only. This site has no SharePoint connection.
            </div>
            <div className="min-h-svh bg-background text-foreground">
              <ToastProvider>
                <Routes>
                  <Route element={<Layout />}>
                    <Route index element={<DispatchBoardPage />} />
                    <Route path="dashboard" element={<DashboardPage />} />
                    <Route path="foremen" element={<ForemenPage />} />
                    <Route path="vehicles" element={<VehiclesPage />} />
                    <Route path="notifications" element={<NotificationsPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </ToastProvider>
            </div>
          </div>
        </MemoryRouter>
      </DataAdapterProvider>
    </QueryClientProvider>
  );
}

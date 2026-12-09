import * as React from "react";
import { createContext, useContext, type PropsWithChildren } from "react";

import type { ISharePointDataAdapter } from "../../data/ISharePointDataAdapter";

const DataAdapterContext = createContext<ISharePointDataAdapter | null>(null);

export function DataAdapterProvider({
  adapter,
  children,
}: PropsWithChildren<{ adapter: ISharePointDataAdapter }>): JSX.Element {
  return (
    <DataAdapterContext.Provider value={adapter}>
      {children}
    </DataAdapterContext.Provider>
  );
}

export function useDataAdapter(): ISharePointDataAdapter {
  const adapter = useContext(DataAdapterContext);
  if (!adapter) {
    throw new Error("SharePoint data adapter is not available.");
  }
  return adapter;
}

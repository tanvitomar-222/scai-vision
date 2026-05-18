import { createContext, useContext } from "react";

export const PluginModeContext = createContext(false);

export function usePluginMode() {
  return useContext(PluginModeContext);
}

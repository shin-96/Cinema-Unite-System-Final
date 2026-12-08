import React, { createContext, useContext } from "react";

export type InternalThemeVariant = "dark" | "light";

export const InternalThemeContext = createContext<InternalThemeVariant>("light");

export const useInternalTheme = (): InternalThemeVariant => {
  return useContext(InternalThemeContext);
};

export default InternalThemeContext;

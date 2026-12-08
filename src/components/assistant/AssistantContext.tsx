import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

export interface AssistantLaunchPayload {
  prompt?: string;
  schemeSlug?: string | null;
  schemeName?: string | null;
}

interface AssistantContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  pendingLaunch: AssistantLaunchPayload | null;
  clearPendingLaunch: () => void;
  openAssistantWith: (payload: AssistantLaunchPayload) => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingLaunch, setPendingLaunch] = useState<AssistantLaunchPayload | null>(null);

  const openAssistantWith = useCallback((payload: AssistantLaunchPayload) => {
    setPendingLaunch(payload);
    setIsOpen(true);
  }, []);

  const clearPendingLaunch = useCallback(() => {
    setPendingLaunch(null);
  }, []);

  return (
    <AssistantContext.Provider
      value={{
        isOpen,
        setIsOpen,
        pendingLaunch,
        clearPendingLaunch,
        openAssistantWith,
      }}
    >
      {children}
    </AssistantContext.Provider>
  );
}

export function useAssistant() {
  const ctx = useContext(AssistantContext);
  if (!ctx) {
    throw new Error("useAssistant must be used inside AssistantProvider");
  }
  return ctx;
}

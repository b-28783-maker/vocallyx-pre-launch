"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type Phase = "email" | "team" | "done";
type SignupSource = "hero" | "footer";
type WaitlistContextValue = {
  email: string;
  setEmail: (email: string) => void;
  phase: Phase;
  activeSource: SignupSource;
  token: string;
  setToken: (token: string) => void;
  setPhase: (phase: Phase) => void;
  setActiveSource: (source: SignupSource) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
};

const WaitlistContext = createContext<WaitlistContextValue | null>(null);

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<Phase>("email");
  const [activeSource, setActiveSource] = useState<SignupSource>("hero");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const value = useMemo(
    () => ({
      email,
      setEmail,
      phase,
      activeSource,
      token,
      setToken,
      setPhase,
      setActiveSource,
      loading,
      setLoading,
    }),
    [email, phase, activeSource, token, loading],
  );

  return (
    <WaitlistContext.Provider value={value}>{children}</WaitlistContext.Provider>
  );
}

export function useWaitlist() {
  const context = useContext(WaitlistContext);
  if (!context) throw new Error("WaitlistProvider is missing");
  return context;
}

"use client";

import { track } from "@vercel/analytics/react";
import { useState, type FormEvent } from "react";
import { signupSchema } from "@/lib/validation";
import { useWaitlist } from "./waitlist-provider";

type SignupSource = "hero" | "footer";
type SignupResponse = { success?: boolean; token?: string; error?: string };

function trackingFields() {
  const query = new URLSearchParams(window.location.search);
  const getValue = (key: string) => (query.get(key) ?? "").slice(0, 512);
  return {
    utmSource: getValue("utm_source"),
    utmMedium: getValue("utm_medium"),
    utmCampaign: getValue("utm_campaign"),
    utmTerm: getValue("utm_term"),
    utmContent: getValue("utm_content"),
    referrer: document.referrer.slice(0, 2048),
  };
}

export function WaitlistForm({ source }: { source: SignupSource }) {
  const {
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
  } = useWaitlist();
  const [localError, setLocalError] = useState("");
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamError, setTeamError] = useState("");

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLocalError("");
    const parsed = signupSchema.safeParse({
      email,
      source,
      website: new FormData(event.currentTarget).get("website")?.toString() ?? "",
    });
    if (!parsed.success) {
      setLocalError(
        parsed.error.issues[0]?.message ?? "Enter a valid email, like name@company.com.",
      );
      return;
    }

    setActiveSource(source);
    setLoading(true);
    track("signup_started", { source });

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...parsed.data, ...trackingFields() }),
      });
      const result = (await response.json()) as SignupResponse;
      if (!response.ok || !result.token) {
        setLocalError(
          result.error ?? "Something went wrong. Please try again.",
        );
        return;
      }

      setToken(result.token);
      setPhase("team");
      setLocalError("");
      track("signup_completed", { source });
      document.getElementById(`waitlist-${source}`)?.scrollIntoView({
        block: "center",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    } catch {
      setLocalError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function chooseTeamSize(teamSize: string) {
    if (teamLoading) return;
    setTeamError("");
    setTeamLoading(true);
    try {
      const response = await fetch("/api/waitlist", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, teamSize }),
      });
      const result = (await response.json()) as SignupResponse;
      if (!response.ok) {
        setTeamError(result.error ?? "Something went wrong. Please try again.");
        return;
      }
      setPhase("done");
      track("team_size_selected", { teamSize });
    } catch {
      setTeamError("Something went wrong. Please try again.");
    } finally {
      setTeamLoading(false);
    }
  }

  const isActiveTeamForm = activeSource === source;

  return (
    <div className="waitlist-form-wrap" id={`waitlist-${source}`}>
      {phase === "email" && (
        <form className="signup-form" onSubmit={submitEmail} noValidate>
          <label className="sr-only" htmlFor={`email-${source}`}>
            Your work email
          </label>
          <input
            autoComplete="email"
            className="signup-input"
            id={`email-${source}`}
            name="email"
            onChange={(event) => {
              setEmail(event.target.value);
              setLocalError("");
            }}
            placeholder="Your work email"
            required
            disabled={loading}
            type="email"
            value={email}
          />
          <div className="honeypot" aria-hidden="true">
            <label htmlFor={`website-${source}`}>Leave this field empty</label>
            <input
              autoComplete="off"
              id={`website-${source}`}
              name="website"
              tabIndex={-1}
              type="text"
            />
          </div>
          <button className="signup-button" disabled={loading} type="submit">
            {loading ? "Joining..." : "Get early access"}
          </button>
        </form>
      )}

      {phase === "team" &&
        (isActiveTeamForm ? (
          <div className="signup-next-step">
            <h3>You are in. One quick question: how big is your calling team?</h3>
            <div className="team-size-options">
              {(["1 to 10", "11 to 50", "More than 50"] as const).map(
                (teamSize) => (
                  <button
                    className="team-size-button"
                    disabled={teamLoading}
                    key={teamSize}
                    onClick={() => chooseTeamSize(teamSize)}
                    type="button"
                  >
                    {teamLoading ? "Saving..." : teamSize}
                  </button>
                ),
              )}
            </div>
            <p className="form-message" aria-live="polite">
              {teamError}
            </p>
          </div>
        ) : (
          <p className="form-message">
            Your signup is saved.{" "}
            <a href={`#waitlist-${activeSource}`}>Answer one quick question.</a>
          </p>
        ))}

      {phase === "done" && (
        <p className="signup-success" role="status" aria-live="polite">
          Thank you. We will email you when early access opens.
        </p>
      )}

      {phase === "email" && (
        <p className="form-message" role="alert" aria-live="polite">
          {localError}
        </p>
      )}
      <p className="privacy-note">
        We only email you about Vocallyx.{" "}
        <a href="/privacy">Privacy policy.</a>
      </p>
    </div>
  );
}

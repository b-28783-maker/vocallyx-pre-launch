"use client";

import { track } from "@vercel/analytics/react";
import { useState } from "react";

const lines = [
  {
    speaker: "Vocallyx AI",
    text: "Hi, this is an AI assistant calling about the demo you asked for. Is now a good time?",
    kind: "ai",
  },
  { speaker: "Lead", text: "I have a minute. What does it do?", kind: "lead" },
  {
    speaker: "Vocallyx AI",
    text: "It makes follow-up calls and tells your team who is interested.",
    kind: "ai",
  },
  {
    speaker: "Lead",
    text: "Okay. Can we do a walkthrough on Thursday?",
    kind: "lead",
  },
] as const;

const waveHeights = [
  20, 32, 44, 27, 55, 37, 61, 43, 69, 50, 36, 58, 46, 70, 38, 55, 30, 63, 42,
  52, 34, 60, 45, 28,
];

export function CallDemo() {
  const [visibleLines, setVisibleLines] = useState<number>(lines.length);
  const isComplete = visibleLines === lines.length;

  function advanceCall() {
    if (isComplete) {
      setVisibleLines(1);
      track("demo_replayed");
    } else {
      setVisibleLines((visible) => Math.min(visible + 1, lines.length));
    }
  }

  return (
    <section className="phone" aria-label="Example call demo">
      <div className="phone-screen">
        <p className="demo-label">Example call</p>
        <h2 className="demo-title">Vocallyx AI</h2>
        <p
          className={`call-status${isComplete ? " interested" : ""}`}
          aria-live="polite"
        >
          {isComplete ? "Interested" : "On call"}
        </p>
        <div className="waveform" aria-hidden="true">
          {waveHeights.map((height, index) => (
            <span
              className="wave-bar"
              key={index}
              style={{ height: `${height}px`, animationDelay: `${index * 35}ms` }}
            />
          ))}
        </div>
        <div className="call-lines" aria-live="polite">
          {lines.slice(0, visibleLines).map((line, index) => (
            <p className={`call-bubble ${line.kind}`} key={index}>
              <strong>{line.speaker}:</strong> {line.text}
            </p>
          ))}
        </div>
        <button className="demo-button" onClick={advanceCall} type="button">
          {isComplete ? "Replay the call" : "Next line"}
        </button>
      </div>
    </section>
  );
}

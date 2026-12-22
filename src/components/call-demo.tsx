"use client";

import { track } from "@vercel/analytics/react";
import { useEffect, useRef, useState } from "react";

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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioError, setAudioError] = useState("");
  const speechRun = useRef(0);
  const isComplete = visibleLines === lines.length;

  useEffect(
    () => () => {
      speechRun.current += 1;
      window.speechSynthesis?.cancel();
    },
    [],
  );

  function stopCallAudio() {
    speechRun.current += 1;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }

  function playCallAudio() {
    if (
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      setAudioError("Audio playback is not supported in this browser.");
      return;
    }

    const speech = window.speechSynthesis;
    const run = ++speechRun.current;
    speech.cancel();
    setAudioError("");
    setIsSpeaking(true);
    setVisibleLines(lines.length);

    const englishVoices = speech
      .getVoices()
      .filter((voice) => voice.lang.toLowerCase().startsWith("en"));
    const aiVoice = englishVoices[0];
    const leadVoice =
      englishVoices.find((voice) => voice.voiceURI !== aiVoice?.voiceURI) ??
      aiVoice;

    function speakLine(index: number) {
      if (speechRun.current !== run) return;
      if (index === lines.length) {
        setIsSpeaking(false);
        return;
      }

      const line = lines[index];
      const utterance = new SpeechSynthesisUtterance(line.text);
      const voice = line.kind === "ai" ? aiVoice : leadVoice;
      if (voice) utterance.voice = voice;
      utterance.lang = "en-US";
      utterance.pitch = line.kind === "ai" ? 0.95 : 1.08;
      utterance.onend = () => speakLine(index + 1);
      utterance.onerror = (event) => {
        if (speechRun.current !== run) return;
        speechRun.current += 1;
        setIsSpeaking(false);
        if (event.error !== "canceled" && event.error !== "interrupted") {
          setAudioError("Audio playback failed. Please try again.");
        }
      };
      speech.speak(utterance);
    }

    speakLine(0);
  }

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
        <div className="demo-actions">
          <button
            className="demo-button"
            onClick={isSpeaking ? stopCallAudio : playCallAudio}
            type="button"
          >
            {isSpeaking ? "Stop call audio" : "Play call audio"}
          </button>
          <button
            className="demo-button"
            disabled={isSpeaking}
            onClick={advanceCall}
            type="button"
          >
            {isComplete ? "Replay the call" : "Next line"}
          </button>
        </div>
        <p className="demo-audio-message" role="status" aria-live="polite">
          {audioError}
        </p>
      </div>
    </section>
  );
}

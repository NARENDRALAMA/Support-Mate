"use client";

import { useMemo, useState } from "react";
import { useSupportMate } from "@/components/supportmate-provider";
import { Button, Panel } from "@/components/ui";

type SpeechRecognitionConstructor = new () => SpeechRecognition;

type SpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionEvent = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function VoiceAssistant() {
  const { profile, result, addActivity } = useSupportMate();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("Try saying: What should I do next?");
  const [response, setResponse] = useState("Voice mode can read the next best action and capture simple intake notes.");

  const nextAction = result.actionPlan.find((item) => item.status !== "complete");
  const supported = useMemo(() => {
    if (typeof window === "undefined") {
      return false;
    }
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }, []);

  function speak(text: string) {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.94;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  }

  function buildResponse(input: string) {
    const lower = input.toLowerCase();
    if (lower.includes("next")) {
      return nextAction
        ? `Your next best action is ${nextAction.title}. ${nextAction.nextBestAction}`
        : "All current demo actions are complete.";
    }
    if (lower.includes("missing") || lower.includes("document")) {
      const missing = result.transparency.missingDocuments;
      return missing.length
        ? `The current missing documents are ${missing.join(", ")}.`
        : "No missing documents are blocking the current demo flow.";
    }
    if (lower.includes("simulate") || lower.includes("real")) {
      return "The intake, matching, progress tracking, and mock packet generation are implemented. Government submission is simulated and clearly labeled.";
    }
    return `I have captured that note for ${profile.parent.firstName}. The agent can use the unified profile to explain next steps and prepare mock forms.`;
  }

  function startListening() {
    if (!supported) {
      const fallback = "Speech recognition is not available in this browser. Text-to-speech and typed demo prompts still work.";
      setResponse(fallback);
      speak(fallback);
      return;
    }

    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) {
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-AU";
    recognition.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript ?? "";
      const answer = buildResponse(text);
      setTranscript(text);
      setResponse(answer);
      speak(answer);
      addActivity({
        kind: "voice",
        title: "Voice prompt handled",
        detail: text,
        simulated: false
      });
    };
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  }

  function runTypedPrompt() {
    const prompt = transcript === "Try saying: What should I do next?" ? "What should I do next?" : transcript;
    const answer = buildResponse(prompt);
    setTranscript(prompt);
    setResponse(answer);
    speak(answer);
    addActivity({
      kind: "voice",
      title: "Typed voice prompt handled",
      detail: prompt,
      simulated: false
    });
  }

  return (
    <Panel className="space-y-4">
      <div>
        <p className="text-xs font-bold uppercase text-[#D0644E]">Voice Assistant</p>
        <h2 className="mt-1 text-xl font-bold text-[#102F2C]">Ask SupportMate</h2>
        <p className="mt-2 text-sm leading-6 text-[#607A76]">
          Speech-to-text works in supported browsers. The fallback keeps the feature demo-ready everywhere.
        </p>
      </div>

      <textarea
        className="min-h-24 w-full rounded-[8px] border border-[#B9D8D4] bg-[#FBFEFD] p-3 text-sm outline-none focus:border-[#126E66] focus:ring-2 focus:ring-[#BCE5DD]"
        value={transcript}
        onChange={(event) => setTranscript(event.target.value)}
        aria-label="Voice transcript"
      />

      <div className="rounded-[8px] border border-[#D7E8E4] bg-[#F2FAF8] p-3 text-sm leading-6 text-[#284D49]">
        {response}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={startListening}>{listening ? "Listening..." : "Use microphone"}</Button>
        <Button variant="secondary" onClick={runTypedPrompt}>Run typed prompt</Button>
      </div>
    </Panel>
  );
}

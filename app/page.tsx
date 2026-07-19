"use client";

import { useRef, useState } from "react";
import questions from "./questions.json";
import { analyzeAnswer, type AnswerFeedback } from "./analyzeAnswer";

type Question = {
  id: number;
  question: string;
  tip: string;
  category: string;
};

type SpeechRecognitionResultLike = {
  0: { transcript: string };
  isFinal: boolean;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

const CATEGORY_LABELS: Record<string, string> = {
  "transition-story": "Transition",
  strengths: "Strengths",
  leadership: "Leadership",
  failure: "Setback",
  motivation: "Motivation",
  "culture-fit": "Culture Fit",
};

export default function Home() {
  const [current, setCurrent] = useState<Question | null>(null);
  const [key, setKey] = useState(0);
  const [flights, setFlights] = useState<number[]>([]);

  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [voiceUnsupported, setVoiceUnsupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  function nextQuestion() {
    const pool = (questions as Question[]).filter(
      (q) => q.id !== current?.id
    );
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setCurrent(pick);
    setKey((k) => k + 1);
    setTranscript("");
    setFeedback(null);
    setIsRecording(false);
    recognitionRef.current?.stop();

    const flightId = Date.now();
    setFlights((f) => [...f, flightId]);
    setTimeout(() => {
      setFlights((f) => f.filter((id) => id !== flightId));
    }, 800);
  }

  function toggleRecording() {
    if (isRecording) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setVoiceUnsupported(true);
      return;
    }

    setTranscript("");
    setFeedback(null);

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let finalText = "";
      for (let i = 0; i < event.results.length; i++) {
        finalText += event.results[i][0].transcript;
      }
      setTranscript(finalText);
    };

    recognition.onend = () => {
      setIsRecording(false);
      setTranscript((finalText) => {
        if (finalText.trim().length > 0) {
          setFeedback(analyzeAnswer(finalText));
        }
        return finalText;
      });
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  }

  return (
    <div className="relative flex min-h-full flex-1 flex-col items-center justify-center overflow-hidden bg-[#F6F4EF] px-6 py-16 text-[#1C2B33]">
      {/* drafting-paper grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(#1C2B33 1px, transparent 1px), linear-gradient(90deg, #1C2B33 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      {/* corner ticks, drafting-corner motif */}
      <div className="pointer-events-none absolute left-6 top-6 h-10 w-10 border-l-2 border-t-2 border-[#C4602F]" />
      <div className="pointer-events-none absolute bottom-6 right-6 h-10 w-10 border-b-2 border-r-2 border-[#C4602F]" />

      {flights.map((id) => (
        <span
          key={id}
          className="animate-flight pointer-events-none fixed bottom-0 left-0 z-[60] text-5xl"
        >
          🦋
        </span>
      ))}

      <main className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        <span className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#C4602F]">
          Interview Practice
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Hi Katie — let&apos;s practice.
        </h1>
        <p className="mt-4 max-w-md text-balance text-base text-[#1C2B33]/70">
          10 questions, built for an Architecture &amp; Design project
          director. Click the button when you&apos;re ready.
        </p>

        <button
          onClick={nextQuestion}
          className="mt-10 rounded-md border-2 border-[#1C2B33] bg-[#1C2B33] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-[#F6F4EF] transition-colors hover:bg-[#F6F4EF] hover:text-[#1C2B33]"
        >
          Give me a question
        </button>

        {current && (
          <div
            key={key}
            className="animate-card-in mt-10 w-full rounded-lg border border-[#1C2B33]/15 bg-white p-8 text-left shadow-[0_2px_0_0_#C4602F]"
          >
            <span className="inline-block rounded-full border border-[#C4602F]/40 bg-[#C4602F]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C4602F]">
              {CATEGORY_LABELS[current.category] ?? current.category}
            </span>
            <p className="mt-4 text-xl font-semibold leading-snug">
              {current.question}
            </p>
            <p className="mt-4 text-sm text-[#1C2B33]/60">
              <span className="font-semibold text-[#1C2B33]/80">Tip — </span>
              {current.tip}
            </p>

            <div className="mt-6 border-t border-[#1C2B33]/10 pt-6">
              <button
                onClick={toggleRecording}
                className={`flex items-center gap-2 rounded-md border-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-colors ${
                  isRecording
                    ? "border-[#C4602F] bg-[#C4602F] text-white"
                    : "border-[#1C2B33]/30 bg-transparent text-[#1C2B33] hover:border-[#1C2B33]"
                }`}
              >
                {isRecording ? "● Stop recording" : "🎙️ Answer out loud"}
              </button>

              {voiceUnsupported && (
                <p className="mt-3 text-sm text-[#C4602F]">
                  Voice input isn&apos;t supported in this browser — try
                  Chrome or Edge.
                </p>
              )}

              {transcript && (
                <p className="mt-4 text-sm italic text-[#1C2B33]/60">
                  &ldquo;{transcript}&rdquo;
                </p>
              )}

              {feedback && (
                <div className="mt-4 rounded-md bg-[#F6F4EF] p-5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-[#C4602F]">
                      {feedback.score}/10
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1C2B33]/50">
                      Feedback
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm text-[#1C2B33]/80">
                    {feedback.bullets.map((bullet, i) => (
                      <li key={i}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <a
        href="https://buildbeautifully.lovable.app/"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-2 right-3 z-50 text-[11px] opacity-70 hover:opacity-100 px-2 py-1 bg-white/40 backdrop-blur-sm rounded-md no-underline text-current transition-opacity"
      >
        Learn how to build sites and apps like this with{" "}
        <span className="underline">Build Beautifully</span>
      </a>

      <style>{`
        @keyframes card-in {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-card-in {
          animation: card-in 0.45s ease-out;
        }
        @keyframes flight {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
          }
          80% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(90vw, -90vh) scale(1.4);
          }
        }
        .animate-flight {
          animation: flight 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

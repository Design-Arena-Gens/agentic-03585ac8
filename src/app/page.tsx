'use client';

import { FormEvent, useMemo, useState } from "react";
import {
  SAMPLE_SCRIPT,
  ScriptBreakdown,
  parseScript,
} from "@/lib/scriptProcessing";

export default function Home() {
  const [script, setScript] = useState<string>(SAMPLE_SCRIPT);
  const [result, setResult] = useState<ScriptBreakdown | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasScenes = useMemo(() => Boolean(result?.scenes.length), [result]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!script.trim()) {
      setError("Paste or write your script before generating prompts.");
      setResult(null);
      return;
    }

    const breakdown = parseScript(script);

    if (!breakdown.scenes.length) {
      setError("No scenes detected. Add scene headers or more structure.");
      setResult(null);
      return;
    }

    setError(null);
    setResult(breakdown);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-zinc-100">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16 md:px-10 lg:px-16">
        <header className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
          <div className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-emerald-300/80">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-300/80" />
            Pixar Pipeline Assistant
          </div>
          <h1 className="text-3xl font-semibold md:text-4xl lg:text-5xl">
            Break your script into synced 3D Pixar-ready scenes and clip prompts
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-zinc-300 md:text-lg">
            Paste a screenplay draft and get structured scene breakdowns,
            dialogue lists, and continuous video prompts for automated
            text-to-image or text-to-video workflows. Scene 1 is expanded into
            tightly linked clips with matching first-frame, last-frame, and
            motion directives for better model synchronicity.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr),minmax(0,1fr)] lg:items-start">
          <form
            onSubmit={handleSubmit}
            className="flex w-full flex-col gap-4 rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_-25px_rgba(0,0,0,0.45)]"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-white">
                1. Paste your script
              </h2>
              <button
                type="button"
                onClick={() => {
                  setScript(SAMPLE_SCRIPT);
                  setResult(null);
                  setError(null);
                }}
                className="rounded-full border border-emerald-400/40 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-200 transition hover:bg-emerald-400/10"
              >
                Load Sample
              </button>
            </div>

            <textarea
              value={script}
              onChange={(event) => setScript(event.target.value)}
              placeholder="Scene 1 - Location&#10;Action lines...&#10;CHARACTER: Dialogue..."
              className="min-h-[360px] w-full resize-y rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm leading-relaxed text-zinc-100 outline-none transition focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-400/30"
            />

            {error && (
              <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm text-rose-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold uppercase tracking-[0.25em] text-slate-950 transition hover:bg-emerald-300 focus:outline-none focus:ring-4 focus:ring-emerald-400/40"
            >
              Generate Scene Blueprint
            </button>

            <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-xs text-zinc-400">
              <p className="font-semibold uppercase tracking-[0.3em] text-zinc-300">
                Tip
              </p>
              <p className="mt-1 leading-relaxed">
                Structure with clear scene headers and use `CHARACTER: Dialogue`
                format for automatic extraction. Scene 1 gets frame-perfect clip
                prompts for diffusion/video models.
              </p>
            </div>
          </form>

          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
              <h2 className="text-lg font-semibold text-white">
                2. Production-ready breakdown
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                Each scene separates cinematic action beats from dialogue and
                adds Pixar-styled camera directives. Scene 1 includes sequential
                clip prompts, keeping first-frame and last-frame cues aligned
                for model sync.
              </p>
              {!hasScenes && (
                <div className=" mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-6 text-center text-sm text-zinc-500">
                  Generate to view scene sheets and clip prompts here.
                </div>
              )}
            </div>

            {result?.scenes.map((scene) => (
              <article
                key={scene.id}
                className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-[0_25px_75px_-35px_rgba(0,0,0,0.6)]"
              >
                <header className="flex flex-col gap-2 border-b border-white/10 pb-4">
                  <p className="text-xs uppercase tracking-[0.35em] text-emerald-200/70">
                    Scene Sheet
                  </p>
                  <h3 className="text-2xl font-semibold text-white">
                    {scene.title}
                  </h3>
                </header>

                <section className="mt-4 flex flex-col gap-4">
                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-200">
                      Screenplay / Visual Direction
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-300">
                      {scene.screenplay.length ? (
                        scene.screenplay.map((line, index) => (
                          <li
                            key={`${scene.id}-screenplay-${index}`}
                            className="rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3"
                          >
                            {line}
                          </li>
                        ))
                      ) : (
                        <li className="rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-zinc-400">
                          No action lines detected. Add descriptive beats for
                          richer prompts.
                        </li>
                      )}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-200">
                      Dialogue Pullsheet
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-200">
                      {scene.dialogue.length ? (
                        scene.dialogue.map((line, index) => (
                          <li
                            key={`${scene.id}-dialogue-${index}`}
                            className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3"
                          >
                            <span className="font-semibold text-emerald-200">
                              {line.speaker}:
                            </span>{" "}
                            <span className="text-zinc-100">
                              {line.content || "(No dialogue line supplied)"}
                            </span>
                          </li>
                        ))
                      ) : (
                        <li className="rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-zinc-400">
                          No dialogue found. Use CHARACTER: line format.
                        </li>
                      )}
                    </ul>
                  </div>
                </section>

                {scene.clips.length > 0 && (
                  <section className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 text-slate-950">
                    <header className="border-b border-emerald-900/30 pb-3">
                      <p className="text-xs uppercase tracking-[0.3em] text-emerald-950/80">
                        Scene 1 Clip Sequence
                      </p>
                      <h4 className="mt-1 text-xl font-semibold text-emerald-950">
                        Continuous Pixar Clip Prompts
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-emerald-900/80">
                        Use these prompts sequentially for diffusion or GenAI
                        video tools. First-frame and last-frame prompts mirror
                        each other to maintain visual continuity.
                      </p>
                    </header>
                    <ul className="mt-4 space-y-4">
                      {scene.clips.map((clip, index) => (
                        <li
                          key={clip.id}
                          className="rounded-2xl border border-emerald-700/30 bg-white/90 p-4 text-slate-900 shadow-[0_12px_24px_-16px_rgba(16,94,60,0.6)]"
                        >
                          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.3em] text-emerald-800">
                            <span>Clip {index + 1}</span>
                            <span>{clip.id}</span>
                          </div>
                          <p className="mt-2 text-sm font-medium text-slate-900">
                            {clip.description}
                          </p>
                          <div className="mt-3 grid gap-3 md:grid-cols-2">
                            <PromptBlock
                              label="First frame prompt"
                              value={clip.firstFramePrompt}
                            />
                            <PromptBlock
                              label="Last frame prompt"
                              value={clip.lastFramePrompt}
                            />
                          </div>
                          <PromptBlock
                            label="Video prompt"
                            value={clip.videoPrompt}
                            className="mt-3"
                          />
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

type PromptBlockProps = {
  label: string;
  value: string;
  className?: string;
};

function PromptBlock({ label, value, className }: PromptBlockProps) {
  return (
    <div
      className={`rounded-xl border border-slate-200/60 bg-slate-50 px-4 py-3 text-slate-900 ${className ?? ""}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-700">
        {label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{value}</p>
    </div>
  );
}

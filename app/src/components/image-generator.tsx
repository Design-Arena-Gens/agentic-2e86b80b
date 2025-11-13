'use client';

import { useActionState, useEffect, useRef, useTransition } from "react";
import { generateImage } from "@/app/actions/generate";

type State =
  | {
      ok: false;
      error: string;
    }
  | {
      ok: true;
      imageUrl: string;
      prompt: string;
      guidanceScale: number;
      aspectRatio: string;
    }
  | undefined;

const DEFAULT_PROMPT =
  "A portrait of a young explorer, freckles, natural light, 85mm lens, ultra realistic photography, cinematic depth of field, 8k, film grain";

export function ImageGenerator() {
  const [state, formAction] = useActionState<State, FormData>(
    generateImage,
    undefined,
  );
  const [isPending, startTransition] = useTransition();
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (state?.ok && imageRef.current) {
      imageRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [state]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pb-16 pt-10">
      <header className="text-center sm:text-left">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
          Hyperreal Studio
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Describe it. Watch it become photoreal.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
          Craft cinematic portraits, product shots, and film-grade visuals with
          an AI studio tuned for lifelike fidelity. Dial in composition, mood,
          and realism without leaving your browser.
        </p>
      </header>

      <form
        action={(formData) => {
          startTransition(() => {
            formAction(formData);
          });
        }}
        className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-100/40 backdrop-blur supports-[backdrop-filter]:bg-white/70 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100"
      >
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Creative brief
          </span>
          <textarea
            name="prompt"
            defaultValue={DEFAULT_PROMPT}
            minLength={10}
            rows={4}
            required
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base leading-6 text-slate-900 shadow-inner focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            placeholder="Hyperreal portrait, soft light, f1.8, high dynamic range, lifelike skin texture..."
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Exclude elements <span className="text-xs text-slate-400">(optional)</span>
          </span>
          <input
            type="text"
            name="negativePrompt"
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 shadow-inner focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            placeholder="Artifacts, distorted hands, exaggerated proportions..."
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Aspect ratio
            </span>
            <select
              name="aspectRatio"
              defaultValue="3:4"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="1:1">Square · 1:1</option>
              <option value="3:4">Portrait · 3:4</option>
              <option value="9:16">Vertical · 9:16</option>
              <option value="16:9">Landscape · 16:9</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Realism focus
            </span>
            <input
              type="range"
              min={1}
              max={10}
              step={0.5}
              defaultValue={3.5}
              name="guidanceScale"
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-slate-200 via-slate-300 to-slate-400 accent-slate-900 dark:from-slate-700 dark:via-slate-600 dark:to-slate-500"
            />
            <span className="text-xs text-slate-400">
              Higher values lock the model closer to your prompt.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-base font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-slate-800 focus:outline-none focus-visible:ring focus-visible:ring-slate-400 disabled:translate-y-0 disabled:bg-slate-600 disabled:shadow-none"
        >
          {isPending ? "Rendering..." : "Generate ultra realistic image"}
        </button>

        {state?.ok === false && (
          <p className="rounded-lg border border-red-200 bg-red-50/60 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200">
            {state.error}
          </p>
        )}
      </form>

      <section className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Latest render
          </h2>
          {state?.ok && (
            <span className="text-sm text-slate-500">
              {state.aspectRatio} · Guidance {state.guidanceScale.toFixed(1)}
            </span>
          )}
        </div>

        <div className="relative flex min-h-[360px] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/80 p-6 text-center transition dark:border-slate-700 dark:bg-slate-900/60">
          {isPending && (
            <div className="flex flex-col items-center gap-3 text-slate-500">
              <div className="h-14 w-14 animate-spin rounded-full border-4 border-slate-200 border-t-slate-500 dark:border-slate-700 dark:border-t-slate-200" />
              <p className="text-sm font-medium">Rendering photorealistic details…</p>
            </div>
          )}

          {!isPending && state?.ok && (
            <figure className="flex flex-col gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imageRef}
                src={state.imageUrl}
                alt={state.prompt}
                className="max-h-[640px] w-full rounded-3xl object-cover shadow-2xl shadow-slate-900/30"
              />
              <figcaption className="text-sm text-slate-500">
                {state.prompt}
              </figcaption>
            </figure>
          )}

          {!isPending && !state && (
            <p className="text-sm text-slate-500">
              Your render will appear here with ultra-realistic lighting, skin, and texture.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

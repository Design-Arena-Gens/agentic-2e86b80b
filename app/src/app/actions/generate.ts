"use server";

type GenerationResult =
  | {
      ok: true;
      imageUrl: string;
      prompt: string;
      guidanceScale: number;
      aspectRatio: string;
    }
  | {
      ok: false;
      error: string;
    };

const POLL_INTERVAL_MS = 1500;
const MAX_POLLS = 20;

async function pollPrediction(
  endpoint: string,
  token: string,
  id: string,
): Promise<GenerationResult> {
  for (let i = 0; i < MAX_POLLS; i += 1) {
    const response = await fetch(`${endpoint}/${id}`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const payload = await response.json();

    if (payload?.status === "succeeded") {
      const outputs = payload?.output;
      if (Array.isArray(outputs) && outputs.length > 0) {
        const imageUrl = outputs[0];
        return {
          ok: true,
          imageUrl,
          prompt: payload?.input?.prompt ?? "",
          guidanceScale: payload?.input?.guidance_scale ?? 3.5,
          aspectRatio: payload?.input?.aspect_ratio ?? "1:1",
        };
      }
      return {
        ok: false,
        error: "Generation succeeded but no image was returned.",
      };
    }

    if (payload?.status === "failed") {
      const detail =
        typeof payload?.error === "string"
          ? payload.error
          : payload?.error?.detail ?? payload?.detail;
      return {
        ok: false,
        error: detail ?? "Generation failed to complete.",
      };
    }

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  return {
    ok: false,
    error: "Generation timed out. Please try again with a simpler prompt.",
  };
}

export async function generateImage(
  _prevState: GenerationResult | undefined,
  formData: FormData,
): Promise<GenerationResult> {
  const prompt = formData.get("prompt");
  const negativePrompt = formData.get("negativePrompt");
  const aspectRatio = (formData.get("aspectRatio") || "1:1").toString();
  const guidanceScale = Number(formData.get("guidanceScale") || 3.5);

  const trimmedPrompt = prompt?.toString().trim();
  if (!trimmedPrompt) {
    return { ok: false, error: "Enter a prompt to describe the scene you want." };
  }

  if (!Number.isFinite(guidanceScale) || guidanceScale < 1 || guidanceScale > 10) {
    return {
      ok: false,
      error: "Guidance scale must be between 1 and 10.",
    };
  }

  const replicateToken = process.env.REPLICATE_API_TOKEN;
  if (!replicateToken) {
    return {
      ok: false,
      error:
        "Missing Replicate credentials. Set the REPLICATE_API_TOKEN environment variable.",
    };
  }

  const endpoint = "https://api.replicate.com/v1/predictions";

  const response = await fetch(endpoint, {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${replicateToken}`,
      "Content-Type": "application/json",
      "X-Client-Name": "agentic-image-builder",
    },
    body: JSON.stringify({
      model: "black-forest-labs/flux-pro",
      input: {
        prompt: trimmedPrompt,
        negative_prompt: negativePrompt?.toString().trim() || undefined,
        aspect_ratio: aspectRatio,
        guidance_scale: guidanceScale,
        output_quality: 90,
        num_inference_steps: 30,
        safety_tolerance: "2",
      },
    }),
  });

  const payload = await response.json();

  if (!response.ok) {
    const detail =
      typeof payload?.detail === "string"
        ? payload.detail
        : payload?.error?.message ?? "Request failed. Try again with a different prompt.";
    return { ok: false, error: detail };
  }

  const predictionId = payload?.id;
  if (!predictionId) {
    return {
      ok: false,
      error: "Replicate did not return a prediction id. Try again.",
    };
  }

  return pollPrediction(endpoint, replicateToken, predictionId);
}

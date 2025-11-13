import { ImageGenerator } from "@/components/image-generator";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-white to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <ImageGenerator />
    </div>
  );
}

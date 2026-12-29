import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="space-y-6">
      <p className="comment-label text-xs">{"//404"}</p>
      <h1 className="text-2xl font-mono font-bold text-retro">Page not found</h1>
      <p className="text-sm font-mono text-retro/60">
        This page does not exist, or it moved.
      </p>
      <div className="flex gap-6 text-xs font-mono text-terminal-muted">
        <Link href="/" className="hover:text-retro transition-colors">
          ← //home
        </Link>
        <Link href="/blog" className="hover:text-retro transition-colors">
          {"//blog →"}
        </Link>
      </div>
    </div>
  );
}

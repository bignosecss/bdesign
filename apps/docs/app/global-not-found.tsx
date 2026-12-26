import type { Metadata } from "next";
import Link from "next/link";
import { getUi } from "@/lib/content/ui";
import "./globals.css";

const en = getUi("en").notFound;
const zh = getUi("zh-CN").notFound;

export const metadata: Metadata = {
  title: en.title,
  description: en.description,
};

const linkClasses =
  "inline-flex min-h-11 items-center rounded-md bg-surface-raised px-4 text-label-md text-content-primary no-underline hover:bg-surface-raised-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Global 404: static export writes out/404.html; serve and nginx return it with status 404. */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main
          id="content"
          className="relative isolate flex min-h-dvh w-full flex-col justify-center gap-5 px-5 py-20"
        >
          <div
            aria-hidden="true"
            className="bd-paper-grid pointer-events-none absolute inset-0 -z-10"
          />
          <p className="font-mono text-caption text-accent-text">{en.eyebrow}</p>
          <h1 className="max-w-2xl text-balance text-display-lg text-content-primary">
            {en.heading}
          </h1>
          <p className="bd-measure-prose text-body-lg text-content-secondary">{en.body}</p>
          <p lang="zh-CN" className="bd-measure-prose text-body-md text-content-secondary">
            {zh.heading}。{zh.body}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/docs/" className={linkClasses}>
              {en.backDocs}
            </Link>
            <Link href="/" className={linkClasses}>
              {en.home}
            </Link>
            <Link href="/zh/docs/" lang="zh-CN" className={linkClasses}>
              {zh.backDocs}
            </Link>
            <Link href="/zh/" lang="zh-CN" className={linkClasses}>
              {zh.home}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}

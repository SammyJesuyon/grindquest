"use client";
import { Mentor } from "@/components/ui";

export default function InstallPage() {
  return (
    <div className="mx-auto max-w-xl py-5">
      <h1 className="font-display text-3xl tracking-wide">Install on your phone</h1>
      <p className="text-sm text-muted">GrindQuest is a web app that installs like a native app: full screen, home-screen icon, works offline.</p>
      <div className="mt-4">
        <Mentor line="Install it and your training grounds are one tap away. No app store needed." />
      </div>
      <div className="card mt-5 p-5">
        <h2 className="text-lg font-bold">🍎 iPhone / iPad (Safari)</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">
          <li>Open this site in <b>Safari</b>.</li>
          <li>
            Tap the <b>Share</b> button (square with arrow).
          </li>
          <li>
            Scroll and tap <b>Add to Home Screen</b>.
          </li>
          <li>
            Tap <b>Add</b>. Launch GrindQuest from your home screen.
          </li>
        </ol>
        <p className="mt-3 text-xs text-muted">Progress is stored per app. Turn on Cloud save (Profile) to keep Safari, the home-screen app and your laptop in sync.</p>
      </div>
      <div className="card mt-3 p-5">
        <h2 className="text-lg font-bold">🤖 Android (Chrome)</h2>
        <p className="mt-2 text-sm">Tap the ⋮ menu → <b>Install app</b> / <b>Add to Home screen</b>.</p>
      </div>
      <div className="card mt-3 p-5">
        <h2 className="text-lg font-bold">💻 Desktop (Chrome / Edge / Safari)</h2>
        <p className="mt-2 text-sm">Click the install icon in the address bar, or in Safari use File → <b>Add to Dock</b>.</p>
      </div>
    </div>
  );
}

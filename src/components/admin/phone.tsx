"use client";
import { CalendarDays, House, ListChecks, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore, useTransition } from "react";
import { removeDevice, saveDevice, testDevice, type FormState } from "@/app/admin/actions";
import { Notice } from "./ui";

const tabs = [["Home", "/admin", House], ["Enquiries", "/admin/enquiries", Users], ["Due today", "/admin/enquiries?due=1", ListChecks], ["Calendar", "/admin/calendar", CalendarDays]] as const;

/** The four places staff open most, within reach of a thumb. Shown on phones and tablets only. */
export function TabBar() {
  const path = usePathname(), due = useSearchParams().get("due") === "1";
  const here = path === "/admin" ? "Home" : path.startsWith("/admin/calendar") ? "Calendar" : path.startsWith("/admin/enquiries") ? (due ? "Due today" : "Enquiries") : "";
  return (
    <nav aria-label="Main pages" className="fixed inset-x-0 bottom-0 z-40 border-t bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-4">{tabs.map(([name, href, Icon]) => (
        <li key={name}><Link href={href} aria-current={here === name ? "page" : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-1 text-sm font-semibold ${here === name ? "text-blue" : "text-slate"}`}><Icon aria-hidden="true" size={22} strokeWidth={here === name ? 2.3 : 1.8} />{name}</Link></li>
      ))}</ul>
    </nav>
  );
}

const never = () => () => {};
type Support = "checking" | "yes" | "install-first" | "no";
function support(): Support {
  if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) return "yes";
  // An iPhone offers alerts only inside the home-screen app. Newer iPads call themselves a Mac.
  return /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? "install-first" : "no";
}
const deviceName = () => (/iPhone/.test(navigator.userAgent) ? "iPhone" : /Android/.test(navigator.userAgent) ? "Android" : /iPad/.test(navigator.userAgent) ? "iPad" : "Computer");

async function subscribe(publicKey: string): Promise<FormState> {
  if ((await Notification.requestPermission()) !== "granted") return { message: "Alerts are blocked for this app. Allow notifications for it in the phone's settings, then try again." };
  const registration = await navigator.serviceWorker.register("/staff-sw.js", { scope: "/admin" });
  await new Promise<void>((resolve) => {
    const worker = registration.installing ?? registration.waiting;
    if (registration.active || !worker) return resolve();
    worker.addEventListener("statechange", () => { if (worker.state === "activated") resolve(); });
  });
  // A subscription left by an earlier account or key would not work, so start fresh.
  await (await registration.pushManager.getSubscription())?.unsubscribe();
  const made = (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })).toJSON();
  return saveDevice({ endpoint: made.endpoint, p256dh: made.keys?.p256dh, auth: made.keys?.auth, label: deviceName() });
}

export function AlertSwitch({ on, publicKey }: { on: boolean; publicKey: string }) {
  const can = useSyncExternalStore<Support>(never, support, () => "checking");
  const [state, setState] = useState<FormState>(null);
  const [busy, start] = useTransition();
  const run = (job: () => Promise<FormState>) => start(async () => {
    try { setState(await job()); } catch { setState({ message: "That did not work. Check the connection and try again." }); }
  });
  if (can === "install-first") return <p>On an iPhone or iPad, add the app to the home screen first. Then open it from there and come back to this page.</p>;
  if (can === "no") return <p>This browser cannot show alerts. Use Chrome on Android, or Safari on iPhone.</p>;
  return (
    <div className="space-y-4">
      <p><strong className="font-semibold">{on ? "Alerts are on for this device." : "Alerts are off for this device."}</strong></p>
      <Notice state={state} />
      <div className="flex flex-wrap gap-3">
        {on ? <>
          <button type="button" disabled={busy} className="btn btn-primary btn-sm" onClick={() => run(testDevice)}>Send a test</button>
          <button type="button" disabled={busy} className="btn btn-line btn-sm" onClick={() => run(removeDevice)}>Turn alerts off</button>
        </> : <button type="button" disabled={busy || can === "checking"} className="btn btn-primary" onClick={() => run(() => subscribe(publicKey))}>{busy ? "Working..." : "Turn alerts on"}</button>}
      </div>
    </div>
  );
}

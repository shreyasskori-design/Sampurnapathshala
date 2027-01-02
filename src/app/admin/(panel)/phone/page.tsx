import { Card, Page } from "@/components/admin/bits";
import { AlertSwitch } from "@/components/admin/phone";
import { requireUser } from "@/lib/auth";
import { alertsOn, pushKeys } from "@/lib/push";

export default async function Phone() {
  const me = await requireUser("leads");
  const [keys, on] = await Promise.all([pushKeys(), alertsOn(me.id)]);
  return (
    <Page title="Phone app and alerts" intro="Keep the dashboard on your phone as an app, and hear about each new enquiry as it arrives.">
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card title="1. Add the app to your phone">
          <p className="font-semibold">Android, in Chrome</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5"><li>Open the three-dot menu at the top right.</li><li>Choose Add to home screen, then Install.</li></ol>
          <p className="mt-5 font-semibold">iPhone, in Safari</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5"><li>Press the Share button.</li><li>Choose Add to Home Screen, then Add.</li><li>Open Sampurna Staff from the home screen and sign in once more.</li></ol>
        </Card>
        <Card title="2. Turn on alerts">
          <AlertSwitch on={on} publicKey={keys.publicKey} />
          <ul className="mt-6 list-disc space-y-1 border-t pt-5 pl-5 text-slate"><li>A new enquiry, as soon as it is sent.</li><li>A form that a student started and left, after about 20 minutes.</li><li>Your follow-ups for the day, once, after 10 am.</li></ul>
          <p className="mt-4 text-slate">An alert shows the student&apos;s first name and country, even on a locked screen. It never shows a phone number. Signing out turns alerts off on this device.</p>
        </Card>
      </div>
    </Page>
  );
}

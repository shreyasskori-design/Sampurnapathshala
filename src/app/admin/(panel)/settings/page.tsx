import { saveSettings } from "@/app/admin/actions";
import { Card, Page } from "@/components/admin/bits";
import { RecordForm } from "@/components/admin/ui";
import { formOptions } from "@/lib/admin/options";
import { settingGroups } from "@/lib/admin/resources";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import type { SettingsKey } from "@/lib/site";

export default async function Settings() {
  await requireUser("site");
  const [settings, options] = await Promise.all([getSettings(), formOptions()]);
  return <Page title="Settings"><div className="space-y-8">{Object.entries(settingGroups).map(([key, g]) => <Card key={key} title={g.title}><p className="-mt-2 mb-6 max-w-2xl text-slate">{g.intro}</p><RecordForm action={saveSettings} fields={g.fields} values={settings[key as SettingsKey]} options={options} hidden={{ group: key }} /></Card>)}</div></Page>;
}

import Image from "next/image";
import Link from "next/link";
import { can, requireUser, type Permission, type Role } from "@/lib/auth";
import { resources } from "@/lib/admin/resources";
import { TabBar } from "@/components/admin/phone";
import { signOut } from "../actions";

export default async function Panel({ children }: { children: React.ReactNode }) {
  const me = await requireUser(undefined, true);
  const groups: [string, Permission, [string, string][]][] = [
    ["Students", "leads", [["Enquiries", "/admin/enquiries"], ["Consultations", "/admin/calendar"], ["Subscribers", "/admin/subscribers"]]],
    ["Results", "performance", [["Performance", "/admin/performance"]]],
    ["Content", "content", [...Object.entries(resources).filter(([, r]) => !r.locked || can(me.role, "site")).map(([k, r]) => [r.title, `/admin/content/${k}`] as [string, string]), ["Media", "/admin/media"]]],
    ["Website", "site", [["Settings", "/admin/settings"], ["Email and logs", "/admin/system"]]],
    ["Access", "users", [["Team", "/admin/team"]]],
  ];
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="on-navy pt-[env(safe-area-inset-top)] lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <details className="group p-5 lg:hidden"><summary className="flex list-none items-center justify-between"><Image src="/brand/logo-compact-on-dark.svg" alt="Sampurna Pathshala" width={92} height={54} unoptimized /><span className="font-semibold">Menu</span></summary><Menu groups={groups.filter((g) => can(me.role, g[1]))} name={me.name} role={me.role} /></details>
        <div className="hidden p-6 lg:block"><Link href="/admin"><Image src="/brand/logo-compact-on-dark.svg" alt="Dashboard" width={130} height={77} unoptimized /></Link><Menu groups={groups.filter((g) => can(me.role, g[1]))} name={me.name} role={me.role} /></div>
      </aside>
      <main className="min-w-0 p-5 pb-28 md:p-10 max-lg:pb-28">{children}</main>
      {can(me.role, "leads") && <TabBar />}
    </div>
  );
}
function Menu({ groups, name, role }: { groups: [string, Permission, [string, string][]][]; name: string; role: string }) {
  return (
    <nav aria-label="Admin" className="mt-7 space-y-6 text-[.98rem]">
      <Link href="/admin" className="block font-semibold hover:text-leaf">Overview</Link>
      {groups.map(([title, , items]) => <div key={title}><p className="text-sm text-[#9db3c9]">{title}</p><ul className="mt-1.5">{items.map(([n, h]) => <li key={h}><Link href={h} className="block py-1 hover:text-leaf">{n}</Link></li>)}</ul></div>)}
      <div className="border-t border-[#2a4664] pt-5"><p>{name}</p><p className="text-sm capitalize text-[#9db3c9]">{role}</p><Link href="/admin/account" className="mt-2 block py-1 hover:text-leaf">My account</Link>{can(role as Role, "leads") && <Link href="/admin/phone" className="block py-1 hover:text-leaf">Phone app and alerts</Link>}<Link href="/" className="block py-1 hover:text-leaf">View website</Link><form action={signOut}><button className="py-1 hover:text-leaf">Sign out</button></form></div>
    </nav>
  );
}

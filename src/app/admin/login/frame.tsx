import Image from "next/image";

/** The card that holds the staff sign-in, forgotten password and new password forms. */
export function LoginFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-sky p-5">
      <div className="w-full max-w-md rounded-lg bg-white p-8">
        <Image src="/brand/logo-compact-on-light.svg" alt="Sampurna Pathshala" width={160} height={94} unoptimized />
        <h1 className="mt-6 text-3xl">{title}</h1>
        {children}
      </div>
    </main>
  );
}

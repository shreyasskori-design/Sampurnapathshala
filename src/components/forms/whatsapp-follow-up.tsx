"use client";
import { WhatsAppIcon } from "@/components/site/client-extras";
import { useWhatsApp } from "@/components/site/consult";
import { waHref } from "@/lib/site";

/** Shown after a form is saved, so a student can carry on in WhatsApp with the reference already written. */
export function WhatsAppFollowUp({ reference }: { reference: string }) {
  const number = useWhatsApp();
  if (!number) return null;
  return <a href={waHref(number, `Hello Sampurna Pathshala, my enquiry reference is ${reference}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-5 bg-white"><WhatsAppIcon className="size-5" />Continue on WhatsApp</a>;
}

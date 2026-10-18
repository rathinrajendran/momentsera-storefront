// app/editor/[event_key]/page.tsx

import { fetchEventByKey } from "../../../lib/api";
import InviteEditorClient from "./InviteEditorClient";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  params: Promise<{
    event_key: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { event_key } = await params;

  const res = await fetchEventByKey(event_key);

  if (!res) {
    notFound();
  }

  return <InviteEditorClient eventKey={event_key} initialData={res} eventId={res.invite?.id} />;
}

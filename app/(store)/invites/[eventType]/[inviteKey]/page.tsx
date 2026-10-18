import { notFound } from "next/navigation";
import { fetchInviteByKey } from "../../../../../lib/api";
import InviteInner from "./InviteInner";

type PageProps = {
  params: Promise<{
    eventType: string;
    inviteKey: string;
  }>;
};

export default async function InviteDetailPage({ params }: PageProps) {
  const { eventType, inviteKey } = await params;

  const invite = await fetchInviteByKey(inviteKey);

  if (!invite) {
    notFound();
  }

  return <InviteInner invite={invite} inviteKey={inviteKey} eventType={eventType} />;
}

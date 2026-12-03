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

  console.log("[Invite page] eventType:", eventType);
  console.log("[Invite page] inviteKey:", inviteKey);
  console.log("[Invite page] API base URL:", process.env.NEXT_PUBLIC_API);

  const invite = await fetchInviteByKey(inviteKey);

  console.log("[Invite page] Invite found:", Boolean(invite));
  console.log("[Invite page] Invite data:", invite);

  if (!invite) {
    console.error("[Invite page] Invite is null; triggering notFound()");
    notFound();
  }

  return <InviteInner invite={invite} inviteKey={inviteKey} eventType={eventType} />;
}

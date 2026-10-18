import { fetchInvitesByCategory } from "../../../../lib/api";
import EventLists from "./EventLists";
type PageProps = {
  params: Promise<{
    eventType: string;
  }>;
};

export default async function InvitesCategoryPage({ params }: PageProps) {
  const { eventType } = await params;

  const invites = await fetchInvitesByCategory(eventType);

  return <EventLists invites={invites} />;
}

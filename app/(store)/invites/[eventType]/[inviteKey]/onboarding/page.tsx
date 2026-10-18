// page.tsx (SERVER COMPONENT)

import OnboardingClient from "./OnboardingClient";
type PageProps = {
  params: Promise<{
    eventType: string;
    inviteKey: string;
  }>;
};
export default async function OnboardingPage({ params }: PageProps) {
  const { eventType, inviteKey } = await params;

  return <OnboardingClient eventType={eventType} inviteKey={inviteKey} />;
}

import { Settings as SettingsIcon } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function SettingsPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Settings"
      description="Company profile, branding, users, permissions, email/SMS, API keys, security and backups."
      icon={SettingsIcon}
    />
  );
}

import type { Metadata } from "next";
import AdminConsole from "./admin-console";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

// Keep the in-memory login and selected app across admin pages.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminConsole>{children}</AdminConsole>;
}

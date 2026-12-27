"use client";

import { AdminProvider } from "@/components/admin-provider";
import { Shell } from "@/components/shell";
import { ToastProvider } from "@/components/toast";

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AdminProvider>
        <Shell>{children}</Shell>
      </AdminProvider>
    </ToastProvider>
  );
}

import type { ReactNode } from "react";
import "./admin-typography.css";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div data-admin-typography className="min-h-dvh min-w-0">
      {children}
    </div>
  );
}

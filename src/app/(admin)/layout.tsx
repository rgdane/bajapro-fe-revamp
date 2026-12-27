import Sidebar from "@/navigation/Sidebar";
import Header from "@/navigation/Header";
import Footer from "@/navigation/Footer";
import { RoleGuard } from "@/features/auth/components/RoleGuard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allow={["admin", "teacher"]}>
      <div className="min-h-screen flex flex-row">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-screen min-w-0">
          <Header />
          <main className="flex-1 overflow-auto">{children}</main>
          <Footer />
        </div>
      </div>
    </RoleGuard>
  );
}

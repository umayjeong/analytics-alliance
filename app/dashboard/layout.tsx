import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardErrorBoundary from "@/components/dashboard/DashboardErrorBoundary";

export const metadata = {
  title: {
    default: "Dashboard | Analytics Alliance",
    template: "%s | Analytics Alliance Dashboard",
  },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="font-sans bg-bg-dark text-text-dark min-h-screen">
      <DashboardSidebar />
      <div className="lg:pl-[240px] pt-14 lg:pt-0 min-h-screen flex flex-col">
        <DashboardErrorBoundary>{children}</DashboardErrorBoundary>
      </div>
    </div>
  );
}

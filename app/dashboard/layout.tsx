import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { FeedbackDialog } from "./_components/FeedbackDialog";
import { NavigationList } from "./_components/NavigationList";
import { UserMenu } from "./_components/UserMenu";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });

  if (!session?.user) {
    redirect("/login?callbackUrl=%2Fdashboard");
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex flex-row gap-2 h-14 items-center border-b px-4">
          <SidebarTrigger aria-label="Menüyü aç veya kapat" />

          <NavigationList />
          <UserMenu name={session.user.name} image={session.user.image} />
        </header>
        {children}
      </SidebarInset>
      <FeedbackDialog />
    </SidebarProvider>
  );
}

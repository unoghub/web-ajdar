import Link from "next/link";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { HugeiconsIcon } from "@hugeicons/react";
import { Home01Icon, Image01Icon, NewspaperIcon, Settings01Icon } from "@hugeicons/core-free-icons";

export async function AppSidebar() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return;

  return (
    <Sidebar variant="inset">
      <SidebarHeader className="flex items-center justify-center">
        <Image
          src="/assets/logo.svg"
          width={75}
          height={50}
          alt="unoglogo"
          className="shrink-0 select-none"
        />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton render={<Link href="/dashboard" />}>
                  <HugeiconsIcon strokeWidth={2} icon={Home01Icon} />
                  <span>Anasayfa</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<Link href="/dashboard/news" />}>
                  <HugeiconsIcon strokeWidth={2} icon={NewspaperIcon} />
                  <span>Bülten</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton render={<Link href="/dashboard/afisator" />}>
                  <HugeiconsIcon strokeWidth={2} icon={Image01Icon} />
                  <span>Afişatör</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href="/dashboard/settings/general" />}>
              <HugeiconsIcon strokeWidth={2} icon={Settings01Icon} />
              Ayarlar
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

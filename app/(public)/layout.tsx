import { Navbar } from "@/components/navbar";
import { client } from "@/lib/orpc.server";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const { volunteerRecruitment, volunteerForm } = await client.settingsRouter.getGeneralSettings();

  return (
    <>
      <Navbar volunteerUrl={volunteerRecruitment ? volunteerForm : undefined} />
      {children}
    </>
  );
}

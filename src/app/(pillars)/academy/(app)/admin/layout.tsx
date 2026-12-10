import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";
import { isAcademyAdmin } from "@/lib/academy-access";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=%2Facademy%2Fadmin");
  if (!(await isAcademyAdmin(session.user.id))) notFound();
  return children;
}

import { redirect } from "next/navigation";
export default function AdminSettingsRedirect() { redirect("/admin?tab=settings"); }

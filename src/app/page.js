import { redirect } from "next/navigation";
import { DEFAULT_LANGUAGE } from "@/lib/siteConfig";

// Root redirects to the default language home.
export default function RootPage() {
  redirect(`/${DEFAULT_LANGUAGE}`);
}

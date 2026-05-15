import AdminGate from "@/components/admin/AdminGate";

export const metadata = {
  title: "Admin · The Political Review",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function AdminLayout({ children }) {
  return <AdminGate>{children}</AdminGate>;
}

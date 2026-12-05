import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "VIRUPPAM internal oil mill & store management console.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

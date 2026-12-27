import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Request a demo | STC Tutors" }, description: "Ask for a demo of the STC white-label learning platform for your organisation." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

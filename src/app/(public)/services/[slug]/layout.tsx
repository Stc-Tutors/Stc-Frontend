import type { Metadata } from "next";
import { GetServiceBySlugAction } from "@/reads/service-catalog";

// The page itself is a client component, so its title and description come from here.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [res] = await GetServiceBySlugAction(slug);
  const service = res?.data;
  if (!service) return {};
  return { title: service.serviceName, description: service.description || undefined };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

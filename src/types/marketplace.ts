// The public Marketplace page's catalogue (stcbe GET /public/marketplace).
export interface PublicMarketplaceCourse {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  category: string;
  serviceType: string;
  serviceName: string;
  // The course's own sign-up-and-pay page. Missing only when the course has no price of its own.
  registerPath?: string;
  coverImageUrl?: string;
  language?: string;
  lessons: number;
  outcomes: string[];
  capacity?: number;
  tutor?: { name: string; avatarUrl?: string };
  price: { amount: number; currency: string; countrySpecific: boolean };
}

export interface PublicMarketplace {
  country: string | null;
  services: { slug: string; name: string; count: number }[];
  courses: PublicMarketplaceCourse[];
}

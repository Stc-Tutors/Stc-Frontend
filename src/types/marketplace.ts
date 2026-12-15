// The public Marketplace page's catalogue (stcbe GET /public/marketplace).
export interface PublicMarketplaceCourse {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  category: string;
  serviceType: string;
  serviceName: string;
  // Special Courses: their own public sign-up page (Enrol opens it).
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

export type TemplateId = "minimal" | "visual_grid" | "dark_pub";

export interface Business {
  id: string;
  user_id: string;
  business_name: string;
  slug: string;
  logo_url: string | null;
  template_id: TemplateId;
  theme_color: string;
  wifi_name: string | null;
  wifi_password: string | null;
  instagram_username: string | null;
  working_hours: string | null;
  currency: string;
  plan_tier: string;
  created_at: string;
}

export type PublicBusiness = Omit<
  Business,
  "user_id" | "plan_tier" | "created_at"
>;

export interface Category {
  id: string;
  business_id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
}

export interface Product {
  id: string;
  category_id: string;
  business_id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  sort_order: number;
}

export const QUOTA_LIMITS = {
  MAX_CATEGORIES: 15,
  MAX_PRODUCTS: 100,
  MAX_IMAGE_SIZE_MB: 0.4, // 400 KB
} as const;


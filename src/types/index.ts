export interface WheelAnnotation {
  centerX: number;
  centerY: number;
  radiusPx: number;
  ellipseRatio: number; // 0.1 (side-on) – 1.0 (dead-front)
  side: "front" | "rear" | "single";
}

export interface BuildAnnotations {
  wheels: WheelAnnotation[];
  imageWidth: number;
  imageHeight: number;
}

export interface VehicleSelection {
  year: number;
  make: string;
  model: string;
  trim?: string;
}

export interface QuoteFormData {
  name: string;
  email: string;
  phone?: string;
  notes?: string;
}

// Extend next-auth Session type
declare module "next-auth" {
  interface User {
    tenantId: string;
    tenantSlug: string;
    tenantName: string;
  }
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      tenantId: string;
      tenantSlug: string;
      tenantName: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    tenantId: string;
    tenantSlug: string;
    tenantName: string;
  }
}

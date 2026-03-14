import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
    athlete?: {
      id: number;
      firstname: string;
      lastname: string;
      profile: string;
      city: string;
      state: string;
    };
  }

  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
    athlete?: {
      id: number;
      firstname: string;
      lastname: string;
      profile: string;
      city: string;
      state: string;
    };
  }
}

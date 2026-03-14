import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";

const config: NextAuthConfig = {
  providers: [
    {
      id: "strava",
      name: "Strava",
      type: "oauth",
      authorization: {
        url: "https://www.strava.com/oauth/authorize",
        params: {
          scope: "read,activity:read_all,profile:read_all",
          response_type: "code",
          approval_prompt: "auto",
        },
      },
      token: "https://www.strava.com/oauth/token",
      userinfo: "https://www.strava.com/api/v3/athlete",
      clientId: process.env.STRAVA_CLIENT_ID,
      clientSecret: process.env.STRAVA_CLIENT_SECRET,
      profile(profile) {
        return {
          id: String(profile.id),
          name: `${profile.firstname} ${profile.lastname}`,
          email: profile.email ?? null,
          image: profile.profile,
          athlete: {
            id: profile.id,
            firstname: profile.firstname,
            lastname: profile.lastname,
            profile: profile.profile,
            city: profile.city,
            state: profile.state,
          },
        };
      },
    },
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
        token.athlete = (profile as any)?.athlete ?? {
          id: (profile as any)?.id,
          firstname: (profile as any)?.firstname,
          lastname: (profile as any)?.lastname,
          profile: (profile as any)?.profile_medium,
          city: (profile as any)?.city,
          state: (profile as any)?.state,
        };
      }

      // Refresh token if expired
      if (
        token.expiresAt &&
        Date.now() / 1000 > (token.expiresAt as number) - 60
      ) {
        try {
          const res = await fetch("https://www.strava.com/oauth/token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              client_id: process.env.STRAVA_CLIENT_ID,
              client_secret: process.env.STRAVA_CLIENT_SECRET,
              grant_type: "refresh_token",
              refresh_token: token.refreshToken,
            }),
          });
          const refreshed = await res.json();
          token.accessToken = refreshed.access_token;
          token.refreshToken = refreshed.refresh_token;
          token.expiresAt = refreshed.expires_at;
        } catch {
          console.error("Failed to refresh Strava token");
        }
      }

      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;
      session.refreshToken = token.refreshToken as string | undefined;
      session.expiresAt = token.expiresAt as number | undefined;
      session.athlete = token.athlete as Session["athlete"];
      return session;
    },
  },
  pages: {
    signIn: "/",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

// Fix circular type reference
import type { Session } from "next-auth";

export const { handlers, auth, signIn, signOut } = NextAuth(config);

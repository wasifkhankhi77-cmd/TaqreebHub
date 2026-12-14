import type { NextAuthConfig } from 'next-auth';

/**
 * Edge-safe part of the NextAuth config (no database, no bcrypt).
 * Used by middleware.ts. The full config with the Credentials provider lives in lib/auth.ts.
 */
export const authConfig = {
  trustHost: true,
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: '/login' },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role ?? 'user';
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? token.sub ?? '';
        session.user.role = (token.role as 'super-admin' | 'admin' | 'user') ?? 'user';
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

// import { createServerClient } from '@supabase/ssr';
// import { cookies } from 'next/headers';
// import { env } from '@/lib/env';

// /** Per-request Supabase client that acts as the signed-in user (RLS applies). */
// export async function createClient() {
//   const cookieStore = await cookies();
//   return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
//     cookies: {
//       getAll() {
//         return cookieStore.getAll();
//       },
//       setAll(cookiesToSet) {
//         try {
//           cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
//         } catch {
//           // Called from a Server Component: cookies can't be written there.
//           // The middleware refreshes the session, so this is safe to ignore.
//         }
//       },
//     },
//   });
// }




import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { env } from '@/lib/env';

type CookieToSet = {
  name: string;
  value: string;
  options: CookieOptions;
};

/** Per-request Supabase client that acts as the signed-in user (RLS applies). */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Components cannot write cookies.
            // Middleware handles session refresh.
          }
        },
      },
    }
  );
}

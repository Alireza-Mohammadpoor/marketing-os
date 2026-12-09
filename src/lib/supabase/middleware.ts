// import { createServerClient } from '@supabase/ssr';
// import { NextResponse, type NextRequest } from 'next/server';
// import { env } from '@/lib/env';

// const AUTH_PAGES = ['/login', '/signup'];

// export async function updateSession(request: NextRequest) {
//   let response = NextResponse.next({ request });

//   const supabase = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
//     cookies: {
//       getAll() {
//         return request.cookies.getAll();
//       },
//       setAll(cookiesToSet) {
//         cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
//         response = NextResponse.next({ request });
//         cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
//       },
//     },
//   });

//   // getUser() validates the token with Supabase Auth; never trust getSession() on the server.
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();

//   const path = request.nextUrl.pathname;
//   const isAuthPage = AUTH_PAGES.includes(path);
//   const isPublic = isAuthPage || path.startsWith('/auth/');

//   const redirectTo = (pathname: string) => {
//     const url = request.nextUrl.clone();
//     url.pathname = pathname;
//     url.search = '';
//     const redirect = NextResponse.redirect(url);
//     response.cookies.getAll().forEach((c) => redirect.cookies.set(c)); // keep refreshed session cookies
//     return redirect;
//   };

//   if (!user && !isPublic) return redirectTo('/login');
//   if (user && isAuthPage) return redirectTo('/dashboard');
//   return response;
// }





import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/lib/env';

type CookieToSet = {
  name: string;
  value: string;
  options: CookieOptions;
};

// const AUTH_PAGES = ['/login', '/signup'];

const AUTH_PAGES = ['/login', '/signup'];
const PUBLIC_AUTH_PAGES = [
  '/forgot-password',
  '/reset-password',
];


export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

//   const isAuthPage = AUTH_PAGES.includes(path);
//   const isPublic = isAuthPage || path.startsWith('/auth/');

const isAuthPage = AUTH_PAGES.includes(path);
const isPublic =
  isAuthPage ||
  PUBLIC_AUTH_PAGES.includes(path) ||
  path.startsWith('/auth/');



  const redirectTo = (pathname: string) => {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = '';

    const redirect = NextResponse.redirect(url);

    response.cookies.getAll().forEach((cookie) =>
      redirect.cookies.set(cookie)
    );

    return redirect;
  };

  if (!user && !isPublic) return redirectTo('/login');
  if (user && isAuthPage) return redirectTo('/dashboard');

  return response;
}

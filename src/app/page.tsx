import { redirect } from 'next/navigation';

// The app opens straight into the authenticated area; middleware sends signed-out visitors to /login.
export default function Home() {
  redirect('/dashboard');
}

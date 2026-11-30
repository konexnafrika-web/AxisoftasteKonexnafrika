import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { dashboardFor } from '@/lib/auth-navigation.mjs';

export default async function AuthLanding() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  redirect(dashboardFor(user));
}

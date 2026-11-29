import { redirect } from 'next/navigation';
export default async function LegacyLocation({ params }) { const { slug } = await params; redirect(`/businesses?location=${encodeURIComponent(slug)}`); }

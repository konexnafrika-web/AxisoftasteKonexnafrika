import { redirect } from 'next/navigation';
export default async function LegacyCategory({ params }) { const { slug } = await params; redirect(`/businesses?category=${encodeURIComponent(slug)}`); }

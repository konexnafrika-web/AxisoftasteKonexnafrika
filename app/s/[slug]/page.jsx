import { redirect } from 'next/navigation';
export default async function Page({params}){redirect(`/b/${encodeURIComponent((await params).slug)}`)}

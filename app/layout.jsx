import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Floating from "@/components/Floating";
import CartProvider from "@/components/cart/CartProvider";
import { getSessionUser } from "@/lib/auth";
import { supabase } from "@/lib/supabase/server";
import PageAnalytics from "@/components/PageAnalytics";


export const dynamic = "force-dynamic";

export const metadata = {
  metadataBase: new URL("https://konexnafrika.com"),
  title: {
    default: "Konexn Afrika Business Marketplace - Konexn Afrika",
    template: "%s - Konexn Afrika",
  },
  description:
    "Konexn Afrika connects and promotes African-owned businesses in the USA. Discover and support African-owned businesses.",
  openGraph: {
    title: "Konexn Afrika Business Marketplace",
    description: "Find and support African Owned Business in USA",
    images: ["/images/wordpress/cropped-photo.jpg"],
    type: "website",
  },
  twitter: { card: "summary_large_image", site: "@KonexnAfrika" },
  icons: { icon: "/images/wordpress/cropped-photo.jpg" },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }) {
  const user = await getSessionUser();
  const db = await supabase();
  const { data: announcementRow } = await db.from("platform_announcement").select("message,enabled").eq("id", true).eq("enabled", true).maybeSingle();
  const announcement = announcementRow?.message || "";
  const { count: unread } = user ? await db.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).is("read_at", null) : { count: 0 };

  return (
    <html lang="en">
      <body>
        <div style={{background:"#fff7d6",color:"#614b00",textAlign:"center",padding:"7px",fontSize:13}}>Preview in development — payments and some features are not yet available.</div>
        {announcement ? (
          <div className="ticker" aria-label="Announcement">
            <span className="track">{announcement} &nbsp; • &nbsp; {announcement} &nbsp; • &nbsp; {announcement} &nbsp; • &nbsp;</span>
          </div>
        ) : null}
        <PageAnalytics />
        <Header user={user ? { role: user.role, hasStore: user.hasStore } : null} unread={unread || 0} />
        <CartProvider>
          <main>{children}</main>
        </CartProvider>
        <Footer />
        <Floating />
      </body>
    </html>
  );
}

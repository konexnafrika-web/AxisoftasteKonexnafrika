import Link from "next/link";
import HeroSearch from "@/components/home/HeroSearch";
import Carousel from "@/components/home/Carousel";
import Counters from "@/components/home/Counters";
import TypedHeading from "@/components/home/TypedHeading";
import StoreCard from "@/components/StoreCard";
import Icon from "@/components/icons";
import { CATEGORIES, LOCATIONS, PLANS, TYPES } from "@/lib/constants";
import { publicMarketplace } from "@/lib/marketplace";

const LOC_TILES = [
  { slug: "arizona", name: "Arizona", grad: "linear-gradient(135deg,#009d00,#181b31)" },
  { slug: "california", name: "California", grad: "linear-gradient(135deg,#008500,#181b31)" },
  { slug: "new-york", name: "New York", grad: "linear-gradient(135deg,#181b31,#009d00)" },
  { slug: "dc", name: "Washington DC", grad: "linear-gradient(135deg,#e0a400,#009d00)" },
  { slug: "texas", name: "Texas", grad: "linear-gradient(135deg,#009d00,#eae100)" },
];

export default async function HomePage() {
  const {stores:approved, products} = await publicMarketplace();
  const featured = approved.filter(s => s.featured).slice(0, 6);

  const counts = {};
  products.forEach((p) => { counts[p.storeId] = (counts[p.storeId] || 0) + 1; });
  const storesWithCounts = featured.map((s) => ({ store: s, count: counts[s.id] || 0 }));

  return (
    <div>
      {/* S1 Hero */}
      <section
        style={{
          background: "linear-gradient(rgba(0,0,0,.49),rgba(0,0,0,.49)), radial-gradient(circle at 30% 20%, #0b3d0b 0%, #181b31 70%)",
          backgroundSize: "cover", backgroundPosition: "center",
          padding: "190px 0", textAlign: "center",
        }}
      >
        <div className="container-k">
          <TypedHeading />
          <p style={{ fontSize: 18, fontWeight: 500, color: "#e5e5e5", margin: "10px 0 30px" }}>
            Discover African-owned businesses across the USA
          </p>
          <div style={{ padding: "30px 0 50px" }}>
            <HeroSearch />
          </div>
        </div>
      </section>

      {/* S2 Featured */}
      <section style={{ padding: "60px 0 45px", background: "#fff" }}>
        <div className="container-k">
          <Carousel />
          <h2 className="section-title" style={{ fontSize: 36, lineHeight: "54px", color: "var(--heading)", marginTop: 25 }}>
            Featured Businesses
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(360px,1fr))", gap: 22, marginTop: 10 }}>
            {storesWithCounts.length === 0 && (
              <p className="muted">No featured businesses yet. Be the first to list!</p>
            )}
            {storesWithCounts.map(({ store, count }) => (
              <StoreCard key={store.id} store={{ ...store, ownerName: "Konexn Vendor" }} productCount={count} />
            ))}
          </div>
        </div>
      </section>

      {/* S3 Popular Categories */}
      <section style={{ padding: "60px 0 45px", background: "var(--bg-soft)" }}>
        <div className="container-k">
          <h2 className="section-title" style={{ fontSize: 36, color: "var(--heading)" }}>Popular Categories</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22 }}>
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={`/businesses?category=${c.slug}`} className="cat-card">
                <span className="icon"><Icon name={c.icon} size={30} /></span>
                <div className="name">{c.name}</div>
                <div className="count">{approved.filter(s => s.category === c.slug).length} Businesses</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* S4-S6 Popular Locations */}
      <section style={{ padding: "60px 0 0" }}>
        <div className="container-k">
          <h2 style={{ fontSize: 30, fontWeight: 700, marginBottom: 25 }}>Popular Locations</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr", gap: 16 }}>
            {LOC_TILES.slice(0, 3).map((l) => (
              <Link key={l.slug} href={`/businesses?location=${l.slug}`} className="loc-tile" style={{ background: l.grad }}>
                <div className="label"><div className="nm">{l.name}</div><div className="ct">{approved.filter(s => s.location === l.slug).length} Businesses</div></div>
              </Link>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16, paddingBottom: 75 }}>
            {LOC_TILES.slice(3).map((l) => (
              <Link key={l.slug} href={`/businesses?location=${l.slug}`} className="loc-tile" style={{ background: l.grad }}>
                <div className="label"><div className="nm">{l.name}</div><div className="ct">{approved.filter(s => s.location === l.slug).length} Businesses</div></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* S7 Counters */}
      <section
        style={{
          background: "linear-gradient(rgba(0,0,0,.8),rgba(0,0,0,.8)), radial-gradient(circle at 70% 30%, #0b3d0b, #181b31)",
          backgroundAttachment: "fixed", padding: "90px 0",
        }}
      >
        <Counters businesses={approved.length} listings={products.filter(p => p.status === "active" && approved.some(s => s.id === p.storeId)).length} locations={new Set(approved.map(s => s.location)).size} />
      </section>

      <section style={{ padding: "60px 0", background: "#fff", textAlign: "center" }}><div className="container-k"><h2 className="section-title">Grow your business with Konexn Afrika</h2><p>Create your storefront and connect with your community.</p><Link href="/submit-listing" className="btn-green" style={{marginTop:20}}>Create a storefront</Link></div></section>

      {/* S10 App */}
      <section style={{ padding: "50px 0" }}>
        <div className="container-k" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 30, alignItems: "center" }}>
          <div style={{ background: "linear-gradient(135deg,#009d00,#181b31)", borderRadius: 12, height: 237, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700 }}>
            App Preview
          </div>
          <div>
            <h2 style={{ fontSize: 34, fontWeight: 700, color: "#222" }}>
              Try Our <span style={{ color: "#009d00" }}>Konexn Afrika</span> App
            </h2>
            <p style={{ fontSize: 20, color: "#222" }}>Find and support African owned Businesses in the USA using the app on your mobile.</p>
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "#222", marginBottom: 12 }}>Get Your App Today</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <a href="https://apps.apple.com/us/app/konexn-afrika/id6471902741" target="_blank" rel="noopener noreferrer" className="btn-outline" style={{ height: 52, justifyContent: "flex-start" }}>
                <Icon name="store" size={20} /> App Store
              </a>
              <a href="https://play.google.com/store/apps/details?id=com.konexnafrika&hl=en&gl=US" target="_blank" rel="noopener noreferrer" className="btn-outline" style={{ height: 52, justifyContent: "flex-start" }}>
                <Icon name="store" size={20} /> Google Play
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

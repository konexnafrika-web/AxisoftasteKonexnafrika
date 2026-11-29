import TitleBanner from "@/components/TitleBanner";
import BusinessBrowser from "@/components/business/BusinessBrowser";
import { publicMarketplace } from "@/lib/marketplace";
import { categoryBySlug, locationBySlug, typeByKey } from "@/lib/constants";

export const metadata = { title: "Find African Businesses in USA" };

export default async function BusinessesPage({ searchParams }) {
  searchParams = await searchParams;
  const market = await publicMarketplace();
  const stores = market.stores
    .map((s) => {
      const products = market.products.filter(p => p.storeId === s.id);
      const prices = products.filter((p) => p.priceType === "fixed" && p.price > 0).map((p) => p.price);
      const ratings = market.reviews.filter((r) => r.store_id === s.id).map((r) => r.rating);
      const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
      return {
        id: s.id,
        slug: s.slug,
        name: s.name,
        cover: s.cover,
        desc: s.description,
        category: s.category,
        categoryName: categoryBySlug(s.category)?.name || "",
        location: s.location,
        locationName: locationBySlug(s.location)?.name || "",
        type: s.type,
        typeLabel: typeByKey(s.type)?.label || "",
        featured: s.featured,
        views: s.views || 0,
        createdAt: s.createdAt,
        productCount: products.length,
        minPrice: prices.length ? Math.min(...prices) : null,
        avgRating,
      };
    });

  return (
    <div>
      <TitleBanner title="Find African Businesses in USA" />
      <div className="soft-area">
        <div className="container-k">
          <BusinessBrowser stores={stores} initial={{ category: searchParams.category, location: searchParams.location, type: searchParams.type, q: searchParams.q || searchParams.keyword }} />
        </div>
      </div>
    </div>
  );
}

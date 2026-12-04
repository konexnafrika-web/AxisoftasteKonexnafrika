import Link from "next/link";
import Icon from "./icons";
import { categoryBySlug, locationBySlug, typeByKey } from "@/lib/constants";

export default function StoreCard({ store, productCount = 0 }) {
  const cat = categoryBySlug(store.category);
  const loc = locationBySlug(store.location);
  const type = typeByKey(store.type);
  return (
    <Link href={`/b/${store.slug}`} className="listing-card" style={{ display: "block", color: "inherit" }}>
      <div className="listing-thumb" style={{ background: store.cover || "#009d00" }} />
      <div className="listing-mid">
        <div className="muted" style={{ fontSize: 14 }}>{cat ? cat.name : "Business"}</div>
        <div style={{ fontSize: 18, lineHeight: "23px", fontWeight: 700, color: "var(--title)", margin: "2px 0 6px" }}>
          {store.name}
        </div>
        <div className="meta">
          <span><Icon name="clock" size={14} /> 2 years ago</span>
          <span><Icon name="user" size={14} /> {store.ownerName || "Owner"}</span>
          <span><Icon name="mapMarker" size={14} /> {loc ? loc.name : "USA"}</span>
        </div>
        <div style={{ marginTop: 8 }}>
          {type && <span className="tag-chip"><Icon name="tag" size={12} /> {type.label}</span>}
          {store.featured && <span className="tag-chip" style={{ background: "#e3f7e3", color: "#009d00" }}>Featured</span>}
        </div>
      </div>
      <div className="listing-right">
        <div className="meta" style={{ justifyContent: "flex-end", marginBottom: 8 }}>
          <span><Icon name="eye" size={14} /> {store.views || 0} Views</span>
        </div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#797979", marginBottom: 10 }}>
          {productCount} {productCount === 1 ? "Listing" : "Listings"}
        </div>
        <span className="btn-green sm" style={{ pointerEvents: "none" }}>View Store</span>
      </div>
    </Link>
  );
}

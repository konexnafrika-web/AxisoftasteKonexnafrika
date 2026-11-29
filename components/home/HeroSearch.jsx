"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, LOCATIONS, TYPES } from "@/lib/constants";
import Icon from "@/components/icons";

export default function HeroSearch() {
  const router = useRouter();
  const [loc, setLoc] = useState(null);
  const [cat, setCat] = useState(null);
  const [type, setType] = useState("");
  const [modal, setModal] = useState(null); // 'loc' | 'cat' | null

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (loc) params.set("location", loc.slug);
    if (cat) params.set("category", cat.slug);
    if (type) params.set("type", type);
    router.push(`/businesses?${params.toString()}`);
  };

  const pick = (which, item) => {
    if (which === "loc") setLoc(item);
    else setCat(item);
    setModal(null);
  };

  return (
    <form className="hero-search" onSubmit={submit}>
      <button type="button" className="hs-field" onClick={() => setModal("loc")}>
        <span className="hs-label">Select Location</span>
        <span className="hs-value">{loc ? loc.name : "Any location"}</span>
      </button>
      <button type="button" className="hs-field" onClick={() => setModal("cat")}>
        <span className="hs-label">Select Category</span>
        <span className="hs-value">{cat ? cat.name : "Any category"}</span>
      </button>
      <select className="hs-field hs-select" value={type} onChange={(e) => setType(e.target.value)}>
        <option value="">Select Type</option>
        {TYPES.map((t) => (
          <option key={t.key} value={t.key}>{t.label}</option>
        ))}
      </select>
      <button type="submit" className="hs-search">Search</button>

      {modal && (
        <div className="hs-modal-backdrop" onClick={() => setModal(null)}>
          <div className="hs-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hs-modal-head">
              <strong>Select {modal === "loc" ? "Location" : "Category"}</strong>
              <button type="button" onClick={() => setModal(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="times" />
              </button>
            </div>
            <div className="hs-modal-list">
              {(modal === "loc" ? LOCATIONS : CATEGORIES).map((item) => (
                <button type="button" key={item.slug} className="hs-modal-item" onClick={() => pick(modal, item)}>
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, LOCATIONS, TYPES } from "@/lib/constants";
import Icon from "@/components/icons";

export default function HeroSearch() {
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [keyword, setKeyword] = useState("");

  function submit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (category) params.set("category", category);
    if (type) params.set("type", type);
    if (keyword.trim()) params.set("q", keyword.trim());
    const query = params.toString();
    router.push(`/businesses${query ? `?${query}` : ""}`);
  }

  return (
    <form className="hero-search" onSubmit={submit} role="search" aria-label="Search businesses">
      <label className="hs-control">
        <Icon name="mapMarker" size={16} />
        <span className="sr-only">Location</span>
        <select value={location} onChange={(e) => setLocation(e.target.value)}>
          <option value="">Select Location</option>
          {LOCATIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select>
      </label>
      <label className="hs-control">
        <Icon name="tag" size={16} />
        <span className="sr-only">Category</span>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Select Category</option>
          {CATEGORIES.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select>
      </label>
      <label className="hs-control">
        <Icon name="listView" size={16} />
        <span className="sr-only">Business type</span>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Select Type</option>
          {TYPES.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
        </select>
      </label>
      <label className="hs-control">
        <Icon name="search" size={16} />
        <span className="sr-only">Keyword</span>
        <input type="search" placeholder="Enter Keyword here ..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      </label>
      <button type="submit" className="hs-search"><Icon name="search" size={17} /> Search</button>
    </form>
  );
}

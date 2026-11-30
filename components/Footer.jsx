import Link from "next/link";
import Logo from "./Logo";
import Icon from "./icons";
import PrivacySettingsButton from "./PrivacySettingsButton";

const SOCIALS = [
  { name: "facebook", href: "https://facebook.com/KonexnAfrika" },
  { name: "twitter", href: "https://twitter.com/KonexnAfrika" },
  { name: "linkedin", href: "https://linkedin.com/company/konexn-afrika-inc" },
  { name: "pinterest", href: "https://pinterest.com/KonexnAfrika" },
  { name: "instagram", href: "https://instagram.com/konexnafrika" },
  { name: "youtube", href: "https://youtube.com/@KonexnAfrika" },
  { name: "tiktok", href: "https://tiktok.com/@KonexnAfrika" },
];
const GROUPS = [
  { title: "Information", links: [ ["Browse All Listings", "/businesses"], ["Submit Listing", "/submit-listing"], ["About Us", "/about-us"], ["Sitemap", "/sitemap"], ["Forums", "/forums"] ] },
  { title: "Help & Support", links: [ ["FAQs", "/faqs"], ["Support", "/contact"], ["Login", "/login"], ["Sign up", "/signup"] ] },
  { title: "Legal Pages", links: [ ["Terms & Conditions", "/terms-conditions"], ["Privacy Policy", "/privacy-policy"], ["Cookie Policy", "/cookie-policy"], ["Content Guidelines", "/content-guidelines"] ] },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-k footer-main">
        <div className="footer-brand">
          <Link href="/" aria-label="Konexn Afrika home"><Logo height={48} variant="white" /></Link>
          <p>At Konexn Afrika, we are passionate about connecting you with African-owned businesses in the United States.</p>
          <div className="footer-social" aria-label="Follow Konexn Afrika">
            {SOCIALS.map((s) => <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name}><Icon name={s.name} size={16} /></a>)}
          </div>
        </div>
        {GROUPS.map((group) => <nav className="footer-column" key={group.title} aria-label={group.title}>
          <h2>{group.title}</h2>
          <ul>{group.links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          {group.title === "Legal Pages" && <PrivacySettingsButton />}
        </nav>)}
      </div>
      <div className="footer-bottom"><div className="container-k">© Konexn Afrika Inc.</div></div>
    </footer>
  );
}

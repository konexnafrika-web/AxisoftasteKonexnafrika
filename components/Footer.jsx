import Link from "next/link";
import Logo from "./Logo";
import Icon from "./icons";

const SOCIALS = [
  { name: "facebook", href: "https://facebook.com/KonexnAfrika" },
  { name: "twitter", href: "https://twitter.com/KonexnAfrika" },
  { name: "linkedin", href: "https://linkedin.com/company/konexn-afrika-inc" },
  { name: "pinterest", href: "https://pinterest.com/KonexnAfrika" },
  { name: "instagram", href: "https://instagram.com/konexnafrika" },
  { name: "youtube", href: "https://youtube.com/@KonexnAfrika" },
  { name: "tiktok", href: "https://tiktok.com/@KonexnAfrika" },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-k top">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Logo height={48} variant="white" />
            <p style={{ marginTop: 16 }}>
              At Konexn Afrika, we are passionate about connecting you with African-owned businesses in the United States.
            </p>
            <div className="footer-social" style={{ marginTop: 16 }}>
              {SOCIALS.map((s) => (
                <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name}>
                  <Icon name={s.name} size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4>Legal Pages</h4>
            <p><Link href="/terms-conditions">Terms &amp; Conditions</Link></p>
            <p><Link href="/privacy-policy">Privacy Policy</Link></p>
            <p><Link href="/cookie-policy">Cookie Policy</Link></p>
          </div>

          <div>
            <h4>Information</h4>
            <p><Link href="/businesses">Browse All Listings</Link></p>
            <p><Link href="/submit-listing">Submit Listing</Link></p>
            <p><Link href="/sitemap">Sitemap</Link></p>
            <p><Link href="/about-us">About Us</Link></p>
            <p><Link href="/login">Login</Link></p>
            <p><Link href="/signup">Sign up</Link></p>
            <p><Link href="/forums">Forums</Link></p>
          </div>

          <div>
            <h4>Help &amp; Support</h4>
            <p><Link href="/faqs">FAQs</Link></p>
            <p><Link href="/contact">Support</Link></p>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container-k" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>© Konexn Afrika Inc.</div>

        </div>
      </div>
    </footer>
  );
}

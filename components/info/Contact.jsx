import ContactMap from './ContactMap';
export default function Contact() {
  return <div className="container-k contact-content">
    <ContactMap />
    <div className="contact-columns"><div><h2>Information</h2><p>10813 Meridian Hill Way, Suite A<br />Upper Marlboro, MD 20772</p><p><a href="tel:3015501231">301-550-1231</a> or <a href="tel:2404760460">240-476-0460</a></p><p><a href="mailto:developer@konexnafrika.com">developer@konexnafrika.com</a></p><a className="btn-green" href="tel:3015501231">Call Instead</a></div><div><h2>Send Us A Message</h2><p>Please email us at <a href="mailto:developer@konexnafrika.com">developer@konexnafrika.com</a>.</p></div></div>
  </div>;
}

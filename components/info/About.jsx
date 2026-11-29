import Icon from '@/components/icons';
import { TESTIMONIALS } from '@/lib/constants';

const steps = [
  ['user', 'Create Account', 'Sign up to access exclusive features and enjoy a personalized experience.'],
  ['plus', 'Submit Listing', 'Share your business or service with our community and reach a wider audience.'],
  ['store', 'Browse African Businesses', 'Discover diverse African-owned businesses and support local entrepreneurs.'],
  ['heart', 'Patronize African Owned Businesses', 'Show support by purchasing products or services from African-owned businesses.'],
];

export default function About() {
  return <>
    <section className="about-intro container-k">
      <div>
        <h2>Konexn Afrika Business Marketplace</h2>
        <p>At Konexn Afrika, we are passionate about connecting you with African-owned businesses in the United States. Our platform serves as a bridge, empowering individuals to discover and support a diverse range of African entrepreneurs and enterprises across various industries.</p>
        <h3>What We Do</h3>
        <p>At Konexn Afrika, we are dedicated to supporting and promoting African-owned businesses in the USA. Our website serves as a platform where entrepreneurs from the African community can showcase their products and services, connect with customers, and expand their networks. We provide a space for these businesses to thrive by offering resources, guidance, and opportunities for collaboration. Together, we are building a vibrant and successful community of African entrepreneurs, driving economic growth, and making a lasting impact in the business landscape. Join us on Konexn Afrika and unlock the potential of your African-owned business today!</p>
      </div>
      <img src="/images/wordpress/about-mockup.png" alt="Konexn Afrika marketplace displayed on a laptop and phone" />
    </section>
    <section className="about-section"><div className="container-k"><h2 className="section-title">How it Works</h2><div className="about-steps">{steps.map(([icon, title, text]) => <div className="about-step" key={title}><Icon name={icon} size={32} /><h3>{title}</h3><p>{text}</p></div>)}</div></div></section>
    <section className="about-section"><div className="container-k"><h2 className="section-title">Customers Say About Us</h2><div className="about-testimonials">{TESTIMONIALS.map(t => <article key={t.name} className="about-quote"><p>“{t.quote}”</p><h3>{t.name}</h3><span>{t.role}</span></article>)}</div></div></section>
  </>;
}

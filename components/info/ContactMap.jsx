"use client";
import { useState } from 'react';
export default function ContactMap() {
  const [show, setShow] = useState(false);
  return <div className="contact-map">
    {show ? <iframe title="Konexn Afrika location in Upper Marlboro" src="https://maps.google.com/maps?q=10813%20Meridian%20Hill%20Way%2C%20Upper%20Marlboro%2C%20MD%2020772&output=embed" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /> :
      <div className="contact-map-placeholder"><p>Load the map from Google? Google may receive information about your device and use cookies.</p><button className="btn-outline" type="button" onClick={() => setShow(true)}>Load Google Map</button></div>}
  </div>;
}

import { useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { stripQuery } from "./analytics.ts";
import SpringBanner from "./components/SpringBanner.tsx";
import NavBar from "./components/Navbar.tsx";
import Footer from "./components/Footer.tsx";
import Hero from "./components/Hero.tsx";
import About from "./components/About.tsx";
import Pricing from "./components/Pricing.tsx";
import Contact from "./components/Contact.tsx";

function App() {
  const [selectedPackage, setSelectedPackage] = useState("");

  return (
    <>
      <header className="sticky top-0 z-50 [@media(max-height:500px)]:static">
        <SpringBanner />
        <NavBar />
      </header>
      <main>
        <Hero id="hero" />
        <About id="about" />
        <Pricing id="pricing" onSelectPackage={setSelectedPackage} />
        <Contact id="contact" selectedPackage={selectedPackage} />
      </main>
      <Footer />
      <Analytics beforeSend={stripQuery} />
    </>
  );
}

export default App;

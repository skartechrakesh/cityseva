import { useEffect } from "react";
import { Download } from "lucide-react";
import Hero from "@/components/Hero";
import City from "@/components/City";
import Anatomy from "@/components/Anatomy";
import Journey from "@/components/Journey";
import MapSection from "@/components/MapSection";
import Officers from "@/components/Officers";
import { AppDownload, Ask, Speak } from "@/components/Closing";
import Emblem from "@/components/Emblem";
import Footer from "@/components/Footer";
import { startSmoothScroll } from "@/lib/scroll";

export default function App() {
  useEffect(startSmoothScroll, []);
  return (
    <>
      <a className="skip" href="#issues">Skip to content</a>
      <header className="nav">
        <a className="brand" href="#top"><img src="./garden.webp" alt="" />CitySeva</a>
        <nav aria-label="Main"><a href="#issues">Issues</a><a href="#report">Report</a><a href="#track">Track</a><a href="#map">Map</a><a href="#officers">For officers</a></nav>
        <a className="get" href="#app"><Download size={18} />Get the app</a>
      </header>
      <main>
        <Hero /><City /><Anatomy /><Journey /><MapSection /><Officers /><Speak /><Ask /><Emblem /><AppDownload />
      </main>
      <Footer />
    </>
  );
}

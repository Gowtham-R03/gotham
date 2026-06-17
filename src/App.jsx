import { useEffect } from "react";
import { initSmoothScroll } from "@studio/core";
import { magnetize } from "@studio/motion";
import Cursor from "./components/Cursor.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/sections/Hero.jsx";
import Batman3D from "./components/sections/Batman3D.jsx";
import Arsenal from "./components/sections/Arsenal.jsx";
import Batmobile from "./components/sections/Batmobile.jsx";
import Rogues from "./components/sections/Rogues.jsx";
import Signal from "./components/sections/Signal.jsx";

// motion timing tokens first, then brand tokens, then base styles
import "@studio/core/tokens.css";
import "./styles/tokens.css";
import "./styles/base.css";

export default function App() {
  useEffect(() => {
    const { destroy } = initSmoothScroll();
    const unmagnet = magnetize(document);
    return () => {
      unmagnet();
      destroy();
    };
  }, []);

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Batman3D />
        <Arsenal />
        <Batmobile />
        <Rogues />
      </main>
      <Signal />
      <div className="grain" aria-hidden="true" />
      <Cursor />
    </>
  );
}

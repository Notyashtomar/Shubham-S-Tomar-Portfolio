import { useCallback, useState } from "react";
import { FieldCanvas } from "./components/FieldCanvas";
import { FirstScrollCinema } from "./components/FirstScrollCinema";
import { Nav } from "./components/Nav";
import { Preloader } from "./components/Preloader";
import { useReveal } from "./hooks/useReveal";
import { Connect } from "./sections/Connect";
import { Hero } from "./sections/Hero";
import { Impact } from "./sections/Impact";
import { Systems } from "./sections/Systems";
import { Think } from "./sections/Think";
import { Toolkit } from "./sections/Toolkit";
import { Trajectory } from "./sections/Trajectory";
import "./styles/global.css";

export default function App() {
  const [ready, setReady] = useState(false);
  const [cinemaActive, setCinemaActive] = useState(false);
  const onDone = useCallback(() => setReady(true), []);
  useReveal(ready);

  return (
    <>
      <a className="skip-link" href="#identity">
        Skip to content
      </a>
      <Preloader onDone={onDone} />
      <FirstScrollCinema ready={ready} onCinemaChange={setCinemaActive} />
      <div className="site-field-layer" aria-hidden="true">
        <FieldCanvas />
        <div className="site-field-veil" />
      </div>
      <Nav />
      <main className="site-main">
        <Hero ready={ready} cinemaActive={cinemaActive} />
        <Think />
        <Systems />
        <Impact />
        <Toolkit />
        <Trajectory />
        <Connect />
      </main>
    </>
  );
}

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar";
import Main from "./components/Main";
import ImpactStats from "./components/ImpactStats";
import Capabilities from "./components/Capabilities";
import AgentEngineering from "./components/AgentEngineering";
import LiveWork from "./components/LiveWork";
import Principles from "./components/Principles";
import CaseStudies from "./components/CaseStudies";
import Testimonials from "./components/Testimonials";
import Work from "./components/Work";
import Skills from "./components/Skills";
import OtherWork from "./components/OtherWork";
import AskAI from "./components/AskAI";
import Contact from "./components/Contact";
import RequestLine from "./components/RequestLine";
import ScrollProgress from "./components/ScrollProgress";
import CommandPalette from "./components/CommandPalette";

function App() {
  // The page is drawn in the browser, so a link like /#contact finds nothing
  // to scroll to until now. Case study links are handled in CaseStudies.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative isolate">
      <RequestLine />
      <ScrollProgress />
      <Navbar />
      <CommandPalette />
      <Main />
      <ImpactStats />
      <Capabilities />
      <AgentEngineering />
      <CaseStudies />
      <Testimonials />
      <Work />
      <Skills />
      <Principles />
      <LiveWork />
      <OtherWork />
      <AskAI />
      <Contact />
    </div>
    </MotionConfig>
  );
}

export default App;

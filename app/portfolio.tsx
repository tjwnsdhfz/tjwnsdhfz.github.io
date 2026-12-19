"use client";
import { useEffect } from "react";
import { landing, activate } from "../showcase/portfolio";

// Static markup is rendered at build time too, so the first artwork and main links
// do not depend on JavaScript loading. A single controller owns this subtree.
const firstFrame = { __html: landing() };
export default function Portfolio() {
  useEffect(activate, []);
  return <div className="home" id="folio" dangerouslySetInnerHTML={firstFrame} />;
}

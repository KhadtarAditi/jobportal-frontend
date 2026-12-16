import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useLocation } from "react-router-dom";
import { ArrowUp } from "lucide-react";

import "../styles/site-effects.css";

export default function SiteEffects() {

  const { pathname } = useLocation();

  const progressRef = useRef(null);
  const scrollTarget = useRef(null);
  const glowRef = useRef(null);

  const [showTop, setShowTop] = useState(false);


  // SMOOTH CURSOR-FOLLOWING GRADIENT

  useEffect(() => {

    const glow = glowRef.current;

    if (!glow) return;

    const motion = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    let visible = false;
    let frame = null;

    function animate() {

      frame = null;

      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      glow.style.transform =
        `translate3d(${currentX}px, ${currentY}px, 0)`;

      if (
        Math.abs(targetX - currentX) > 0.3 ||
        Math.abs(targetY - currentY) > 0.3
      ) {
        frame = requestAnimationFrame(animate);
      }

    }

    function movePointer(event) {

      if (!motion.matches || event.pointerType === "touch") {
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {

        currentX = targetX;
        currentY = targetY;

        visible = true;

        glow.style.transform =
          `translate3d(${currentX}px, ${currentY}px, 0)`;

        glow.classList.add("jp-glow-active");

      }

      if (frame === null) {
        frame = requestAnimationFrame(animate);
      }

    }

    function hideGlow() {

      visible = false;

      glow.classList.remove("jp-glow-active");

      if (frame !== null) {

        cancelAnimationFrame(frame);
        frame = null;

      }

    }

    document.addEventListener(
      "pointermove",
      movePointer,
      { passive: true }
    );

    document.documentElement.addEventListener(
      "pointerleave",
      hideGlow
    );

    window.addEventListener("blur", hideGlow);

    motion.addEventListener("change", hideGlow);

    return () => {

      document.removeEventListener(
        "pointermove",
        movePointer
      );

      document.documentElement.removeEventListener(
        "pointerleave",
        hideGlow
      );

      window.removeEventListener("blur", hideGlow);

      motion.removeEventListener("change", hideGlow);

      hideGlow();

    };

  }, []);


  // SCROLL PROGRESS

  useEffect(() => {

    function updateScroll(event) {

      const page = document.scrollingElement;

      const target =
        event?.target instanceof HTMLElement &&
        event.target.scrollHeight >
          event.target.clientHeight
          ? event.target
          : page;

      if (!target) return;

      scrollTarget.current = target;

      const scrollable =
        target.scrollHeight - target.clientHeight;

      const progress =
        scrollable > 0
          ? target.scrollTop / scrollable
          : 0;

      if (progressRef.current) {

        progressRef.current.style.transform =
          `scaleX(${Math.min(1, Math.max(0, progress))})`;

      }

      setShowTop(target.scrollTop > 350);

    }

    updateScroll();

    document.addEventListener(
      "scroll",
      updateScroll,
      {
        passive: true,
        capture: true,
      }
    );

    return () => {

      document.removeEventListener(
        "scroll",
        updateScroll,
        true
      );

    };

  }, [pathname]);


  // PAGE TRANSITIONS

  useEffect(() => {

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const main = document.querySelector("main");

    const animation = main?.animate(
      [
        { opacity: 0.75 },
        { opacity: 1 },
      ],
      {
        duration: 450,
        easing: "ease-out",
      }
    );

    return () => animation?.cancel();

  }, [pathname]);


  // SCROLL REVEAL

  useEffect(() => {

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const selector =
      "main article, main .pastel-card, main a.bg-white.rounded-2xl";

    const seen = new WeakSet();

    const observer = new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (!entry.isIntersecting) return;

          entry.target.animate(
            [
              { opacity: 0.7 },
              { opacity: 1 },
            ],
            {
              duration: 500,
              easing: "ease-out",
            }
          );

          observer.unobserve(entry.target);

        });

      },
      { threshold: 0.12 }
    );

    function registerCards() {

      document
        .querySelectorAll(selector)
        .forEach((element) => {

          if (seen.has(element)) return;

          seen.add(element);

          observer.observe(element);

        });

    }

    registerCards();

    const mutation = new MutationObserver(
      registerCards
    );

    mutation.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {

      observer.disconnect();
      mutation.disconnect();

    };

  }, [pathname]);


  // BACK TO TOP

  function backToTop() {

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const target =
      scrollTarget.current ||
      document.scrollingElement;

    target?.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });

  }


  return (

    <>

      {/* CURSOR GRADIENT */}

      <div
        ref={glowRef}
        className="jp-cursor-gradient"
        aria-hidden="true"
      />


      {/* SCROLL PROGRESS */}

      <div
        className="jp-scroll-progress"
        ref={progressRef}
        aria-hidden="true"
      />


      {/* BACK TO TOP */}

      {showTop && (

        <button
          type="button"
          className="jp-back-to-top"
          onClick={backToTop}
          aria-label="Back to top"
          title="Back to top"
        >

          <ArrowUp size={21} />

        </button>

      )}

    </>

  );

}
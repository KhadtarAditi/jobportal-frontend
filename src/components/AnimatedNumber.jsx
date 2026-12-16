import { useEffect, useRef, useState } from "react";

export default function AnimatedNumber({
  value,
  duration = 800,
}) {
  const number =
    value === null ||
    value === undefined ||
    value === ""
      ? null
      : Number(value);

  const target = Number.isFinite(number)
    ? Math.max(0, Math.round(number))
    : null;

  const [display, setDisplay] = useState(0);

  const previousValue = useRef(0);

  useEffect(() => {
    if (target === null) return;

    let frame;
    let startTime = null;

    const initialValue = previousValue.current;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const animationDuration = reducedMotion
      ? 0
      : Math.max(1, duration);

    function animate(timestamp) {
      if (startTime === null) {
        startTime = timestamp;
      }

      const progress =
        animationDuration === 0
          ? 1
          : Math.min(
              (timestamp - startTime) /
                animationDuration,
              1
            );

      const easing =
        1 - Math.pow(1 - progress, 3);

      const current = Math.round(
        initialValue +
          (target - initialValue) * easing
      );

      previousValue.current = current;

      setDisplay(current);

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);

  }, [target, duration]);

  if (target === null) {
    return <span>—</span>;
  }

  return (
    <span className="tabular-nums">

      <span className="sr-only">
        {target.toLocaleString("en-IN")}
      </span>

      <span aria-hidden="true">
        {display.toLocaleString("en-IN")}
      </span>

    </span>
  );
}
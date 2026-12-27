import { useEffect, useRef, useState } from "react";
import { Globe2, Plane, GraduationCap } from "lucide-react";
import { usePresentationMotion } from "@/lib/presentation-motion";
import type { Stage } from "./campus-stage";

type Props = { kind: "globe" | "folio" | "portal"; selection: number };

export function CampusScene({ kind, selection }: Props) {
  const [failedPoster, setFailedPoster] = useState("");
  const poster =
    kind === "globe"
      ? "campus-world"
      : kind === "portal"
        ? selection === 1
          ? "campus-advertiser"
          : "campus-tram"
        : "";
  const holder = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const { paused } = usePresentationMotion();
  const settings = useRef({ paused, selection });
  useEffect(() => {
    settings.current = { paused, selection };
    stage.current?.refresh();
  }, [paused, selection]);
  useEffect(() => {
    const box = holder.current;
    if (!box || !("IntersectionObserver" in window)) return;
    let disposed = false;
    let nearby = false;
    let software = false;
    let waiting = false;
    const inputEvents = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    const removeInput = () => {
      for (const event of inputEvents) window.removeEventListener(event, activate);
    };
    function activate() {
      waiting = false;
      removeInput();
      schedule();
    }
    let cancel: (() => void) | undefined;
    const start = () => {
      cancel = undefined;
      if (disposed || !nearby) return;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
        failIfMajorPerformanceCaveat: kind !== "folio" && !software,
      });
      // The rendered cover stays visible on low-power devices. Only request
      // the more expensive software path after the visitor interacts.
      if (!context && !software && kind !== "folio" && "WebGL2RenderingContext" in window) {
        software = true;
        waiting = true;
        for (const event of inputEvents)
          window.addEventListener(event, activate, { passive: true });
        return;
      }
      observer.disconnect();
      if (!context) return;
      const release = () => context.getExtension("WEBGL_lose_context")?.loseContext();
      void Promise.all([
        import("./campus-stage"),
        kind === "portal"
          ? import("./campus-portal").then((m) => m.createPortal)
          : kind === "globe"
            ? import("./campus-globe").then((m) => m.createGlobe)
            : import("./campus-folio").then((m) => m.createFolio),
      ])
        .then(([{ mountCampus }, create]) => {
          if (disposed) {
            release();
            return;
          }
          stage.current = mountCampus(
            box,
            canvas,
            context,
            kind,
            create,
            () => settings.current,
            software,
          );
        })
        .catch(() => {
          // The in-document illustration and every link also work without a GPU.
          release();
          if (!disposed) box.removeAttribute("data-live");
        });
    };
    function schedule() {
      if (waiting || !nearby || disposed || cancel || document.readyState !== "complete") return;
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(start, { timeout: 650 });
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(start, 30);
        cancel = () => window.clearTimeout(id);
      }
    }
    window.addEventListener("load", schedule, { once: true });
    const observer = new IntersectionObserver(
      ([entry]) => {
        nearby = entry.isIntersecting;
        schedule();
      },
      { rootMargin: "260px" },
    );
    observer.observe(box);
    return () => {
      disposed = true;
      window.removeEventListener("load", schedule);
      removeInput();
      cancel?.();
      observer.disconnect();
      stage.current?.dispose();
      stage.current = null;
    };
  }, [kind]);

  return (
    <div ref={holder} className={"campus-stage campus-" + kind} aria-hidden="true">
      {poster && failedPoster !== poster ? (
        <img
          className="campus-poster"
          alt=""
          src={import.meta.env.BASE_URL + poster + ".webp"}
          width={840}
          height={840}
          fetchPriority="high"
          onError={() => setFailedPoster(poster)}
        />
      ) : (
        <div className="campus-emblem">
          {kind === "globe" ? (
            <>
              <Globe2 strokeWidth={0.65} />
              <Plane />
            </>
          ) : (
            <>
              <GraduationCap strokeWidth={1} />
              <span>CliniGA</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef } from "react";
import { Globe2, Plane, GraduationCap } from "lucide-react";
import { usePresentationMotion } from "@/lib/presentation-motion";
import type { Stage } from "./campus-stage";

type Props = { kind: "globe" | "folio" | "portal"; selection: number };

export function CampusScene({ kind, selection }: Props) {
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
    let cancel: (() => void) | undefined;
    const start = () => {
      cancel = undefined;
      if (disposed || !nearby) return;
      observer.disconnect();
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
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
          stage.current = mountCampus(box, canvas, context, kind, create, () => settings.current);
        })
        .catch(() => {
          // The in-document illustration and every link also work without a GPU.
          release();
          if (!disposed) box.removeAttribute("data-live");
        });
    };
    const schedule = () => {
      if (!nearby || disposed || cancel || document.readyState !== "complete") return;
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(start, { timeout: 650 });
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(start, 30);
        cancel = () => window.clearTimeout(id);
      }
    };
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
      cancel?.();
      observer.disconnect();
      stage.current?.dispose();
      stage.current = null;
    };
  }, [kind]);

  return (
    <div ref={holder} className={"campus-stage campus-" + kind} aria-hidden="true">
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
    </div>
  );
}

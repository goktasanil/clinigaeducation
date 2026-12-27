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
    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        observer.disconnect();
        void Promise.all([
          import("./campus-stage"),
          kind === "portal"
            ? import("./campus-portal").then((m) => m.createPortal)
            : kind === "globe"
              ? import("./campus-globe").then((m) => m.createGlobe)
              : import("./campus-folio").then((m) => m.createFolio),
        ])
          .then(([{ mountCampus }, create]) => {
            if (!disposed) stage.current = mountCampus(box, kind, create, () => settings.current);
          })
          .catch(() => {
            // The in-document illustration and every link also work without a GPU.
            box.removeAttribute("data-live");
          });
      },
      { rootMargin: "260px" },
    );
    observer.observe(box);
    return () => {
      disposed = true;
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

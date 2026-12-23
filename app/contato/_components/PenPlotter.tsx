"use client";

import * as React from "react";
import {
  apply,
  cachedLayout,
  joinStrokes,
  layoutText,
  placeMatrix,
  pointAt,
  sharedPrefix,
  shift,
  solveArm,
  type RawHandName,
  type RawStroke,
} from "../_lib/handwriting-engine";
import type { RawReasonId } from "../_lib/raw-contact";

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function useOnScreen(
  ref: { current: Element | null },
  margin = "0px",
): { seen: boolean; now: boolean } {
  const [state, setState] = React.useState({ seen: false, now: false });
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setState({ seen: true, now: true });
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        const on = es[es.length - 1].isIntersecting;
        setState((s) =>
          s.now === on && (s.seen || !on) ? s : { seen: s.seen || on, now: on },
        );
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return state;
}

export type PlotGeo = {
  /** shoulder */
  bx: number;
  by: number;
  l1: number;
  l2: number;
  bend: number;
  /** paper (local) to stage matrix */
  m: number[];
  /** where the pen rests, in paper coords */
  park: number[];
  /** pen length and its fixed angle in degrees */
  pen: number;
  penAngle: number;
  tube: string;
  housing: number;
  /** line-art scale */
  k: number;
  /** housing colour: accent or second */
  tone?: "accent" | "second";
};

// Hero and composer stage geometries tuned for RAW /contato legibility and clearance
export const HERO_GEO: PlotGeo = {
  bx: 410,
  by: -195,
  l1: 300,
  l2: 310,
  bend: -1,
  m: shift(placeMatrix(84, 236, -5), 44, -152),
  park: [310, -44],
  pen: 44,
  penAngle: -62,
  tube: "M410 -195C410 -240 434 -268 458 -304",
  housing: -90,
  k: 0.82,
};

export const HERO_BOX = { w: 316, h: 224 };

export const WE_GEO: PlotGeo = {
  bx: 700,
  by: 112,
  l1: 330,
  l2: 315,
  bend: 1,
  m: [1, 0, 0, 1, 0, 56],
  park: [636, 4],
  pen: 48,
  penAngle: -58,
  tube: "M700 112C748 104 776 68 846 46",
  housing: -12,
  k: 0.82,
  tone: "second",
};

export const DESK_GEO: PlotGeo = {
  bx: 368,
  by: 64,
  l1: 252,
  l2: 232,
  bend: -1,
  m: [1, 0, 0, 1, 118, 178],
  park: [446, -66],
  pen: 58,
  penAngle: -58,
  tube: "M368 64C368 6 430 -26 540 -44",
  housing: -90,
  k: 1,
};

export const DESK_BOX = { w: 484, h: 314 };
export const DESK_SIZES = [28, 25, 22, 20, 18, 16, 15, 14];

type PlotterProps = {
  geo: PlotGeo;
  strokes: RawStroke[];
  ink: string;
  width: number;
  /** drawing speed in paper units per second */
  rate: number;
  active: boolean;
  reduced: boolean;
  /** bump to rewrite from a clean sheet */
  epoch?: number;
  fade?: boolean;
  onDone?: () => void;
  onTick?: (done: number) => void;
  paper?: React.ReactNode;
  over?: React.ReactNode;
};

const RAD = 180 / Math.PI;
const useIsoLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

export function Plotter({
  geo,
  strokes,
  ink,
  width,
  rate,
  active,
  reduced,
  epoch = 0,
  fade,
  onDone,
  onTick,
  paper,
  over,
}: PlotterProps) {
  const paths = React.useRef<(SVGPathElement | null)[]>([]);
  const upper = React.useRef<SVGGElement | null>(null);
  const fore = React.useRef<SVGGElement | null>(null);
  const elbow = React.useRef<SVGGElement | null>(null);
  const clamp = React.useRef<SVGGElement | null>(null);
  const pen = React.useRef<SVGGElement | null>(null);
  const dot = React.useRef<SVGCircleElement | null>(null);

  const st = React.useRef({
    i: 0,
    phase: 3,
    along: 0,
    px: geo.park[0],
    py: geo.park[1],
    lift: 1,
    drawn: 0,
    prev: [] as RawStroke[],
    epoch: -1,
    doneLen: 0,
    total: 0,
    raf: 0,
    last: 0,
  });

  const live = React.useRef({ strokes, geo, rate, active, onDone, onTick });
  live.current = { strokes, geo, rate, active, onDone, onTick };

  const pose = React.useCallback((x: number, y: number, lift: number) => {
    const g = live.current.geo;
    const P = apply(g.m, x, y, [0, 0]);
    const tx = P[0] - lift * 1.6 * g.k;
    const ty = P[1] - lift * 4 * g.k;
    const pa = g.penAngle / RAD;
    const cx = tx + g.pen * Math.cos(pa);
    const cy = ty + g.pen * Math.sin(pa);
    const s = solveArm(g.bx, g.by, g.l1, g.l2, cx, cy, g.bend);
    const ex = s.ex.toFixed(2) + " " + s.ey.toFixed(2);
    if (upper.current) {
      upper.current.setAttribute(
        "transform",
        `translate(${g.bx} ${g.by}) rotate(${(s.a1 * RAD).toFixed(2)})`,
      );
    }
    if (elbow.current) {
      elbow.current.setAttribute("transform", `translate(${ex})`);
    }
    if (fore.current) {
      fore.current.setAttribute(
        "transform",
        `translate(${ex}) rotate(${(s.a2 * RAD).toFixed(2)})`,
      );
    }
    const ax = s.ex + g.l2 * Math.cos(s.a2);
    const ay = s.ey + g.l2 * Math.sin(s.a2);
    if (clamp.current) {
      clamp.current.setAttribute(
        "transform",
        `translate(${ax.toFixed(2)} ${ay.toFixed(2)})`,
      );
    }
    const px = ax - g.pen * Math.cos(pa);
    const py = ay - g.pen * Math.sin(pa);
    if (pen.current) {
      pen.current.setAttribute(
        "transform",
        `translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${g.penAngle})`,
      );
    }
    if (dot.current) {
      dot.current.setAttribute("cx", P[0].toFixed(2));
      dot.current.setAttribute("cy", P[1].toFixed(2));
      dot.current.style.opacity = String(Math.max(0, 1 - lift * 3));
    }
  }, []);

  const show = (k: number, f: number) => {
    const el = paths.current[k];
    if (!el) return;
    if (f <= 0) {
      el.style.visibility = "hidden";
      return;
    }
    el.style.visibility = "visible";
    el.style.strokeDashoffset = f >= 1 ? "0" : String(1 - f);
  };

  const tick = React.useCallback(
    (now: number) => {
      const s = st.current;
      const L = live.current;
      s.raf = 0;
      if (!L.active) {
        s.last = 0;
        return;
      }
      const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60;
      s.last = now;
      const list = L.strokes;
      let budget = dt;
      let guard = 0;
      while (budget > 1e-6 && guard++ < 400) {
        if (s.phase === 0 || s.phase === 2) {
          const tgx = s.phase === 0 ? list[s.i].pts[0] : L.geo.park[0];
          const tgy = s.phase === 0 ? list[s.i].pts[1] : L.geo.park[1];
          const v = L.rate * (s.phase === 0 ? 2.6 : 1.4);
          const dist = Math.hypot(tgx - s.px, tgy - s.py);
          if (v * budget >= dist) {
            budget -= dist / v;
            s.px = tgx;
            s.py = tgy;
            if (s.phase === 0) {
              s.phase = 1;
              s.along = 0;
            } else {
              s.phase = 3;
              budget = 0;
              if (L.onDone) L.onDone();
            }
          } else {
            s.px += ((tgx - s.px) / dist) * v * budget;
            s.py += ((tgy - s.py) / dist) * v * budget;
            budget = 0;
          }
        } else if (s.phase === 1) {
          const cur = list[s.i];
          const remain = cur.len - s.along;
          if (L.rate * budget >= remain) {
            budget -= remain / L.rate;
            show(s.i, 1);
            s.doneLen += cur.len;
            s.i++;
            s.drawn = s.i;
            const end = cur.pts.length;
            s.px = cur.pts[end - 2];
            s.py = cur.pts[end - 1];
            s.phase = s.i >= list.length ? 2 : 0;
          } else {
            s.along += L.rate * budget;
            budget = 0;
            show(s.i, s.along / cur.len);
            const P = pointAt(cur, s.along, [0, 0]);
            s.px = P[0];
            s.py = P[1];
          }
        } else {
          break;
        }
      }
      const want = s.phase === 1 ? 0 : 1;
      s.lift += (want - s.lift) * Math.min(1, dt * 16);
      pose(s.px, s.py, s.lift);
      if (L.onTick) {
        L.onTick(
          s.total
            ? Math.min(1, (s.doneLen + (s.phase === 1 ? s.along : 0)) / s.total)
            : 1,
        );
      }
      if (s.phase !== 3 || Math.abs(want - s.lift) > 0.01) {
        s.raf = requestAnimationFrame(tick);
      }
    },
    [pose],
  );

  useIsoLayoutEffect(() => {
    const s = st.current;
    const fresh = s.epoch !== epoch;
    s.epoch = epoch;
    const keep = fresh ? 0 : Math.min(sharedPrefix(s.prev, strokes), s.drawn);
    s.prev = strokes;
    s.total = 0;
    s.doneLen = 0;
    for (let k = 0; k < strokes.length; k++) {
      s.total += strokes[k].len;
      if (k < keep) s.doneLen += strokes[k].len;
    }
    if (reduced) {
      for (let k = 0; k < strokes.length; k++) show(k, 1);
      s.i = s.drawn = strokes.length;
      s.phase = 3;
      s.px = geo.park[0];
      s.py = geo.park[1];
      s.lift = 1;
      pose(s.px, s.py, 1);
      if (onTick) onTick(1);
      return;
    }
    for (let k = 0; k < strokes.length; k++) show(k, k < keep ? 1 : 0);
    s.i = s.drawn = keep;
    s.along = 0;
    s.phase = strokes.length > keep ? 0 : 2;
    pose(s.px, s.py, s.lift);
    if (!s.raf && active) {
      s.last = 0;
      s.raf = requestAnimationFrame(tick);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, epoch, reduced]);

  React.useEffect(() => {
    const s = st.current;
    if (active && !s.raf && s.phase !== 3 && !reduced) {
      s.last = 0;
      s.raf = requestAnimationFrame(tick);
    }
  }, [active, reduced, tick]);

  React.useEffect(
    () => () => {
      const s = st.current;
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
    },
    [],
  );

  const g = geo;
  const k = g.k;
  const m = "matrix(" + g.m.join(" ") + ")";
  const tone = g.tone === "second" ? "cnt-a-sec" : "cnt-a-acc";
  const toneB = g.tone === "second" ? "cnt-a-acc" : "cnt-a-sec";

  return (
    <>
      <g transform={m}>
        {paper}
        <g
          className={"cnt-written" + (fade ? " cnt-fade" : "")}
          stroke={ink}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {strokes.map((s, i) => (
            <path
              key={i}
              ref={(el) => {
                paths.current[i] = el;
              }}
              d={s.d}
              pathLength={1}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="cnt-stroke"
            />
          ))}
        </g>
        {over}
      </g>
      <g className="cnt-arm" strokeWidth={2.1 * k} aria-hidden="true">
        <path className="cnt-tube-o" d={g.tube} strokeWidth={25 * k} />
        <path className="cnt-tube-f" d={g.tube} strokeWidth={20 * k} />
        <path
          className="cnt-tube-r"
          d={g.tube}
          strokeWidth={20 * k}
          strokeDasharray={`${1.6 * k} ${6.5 * k}`}
        />
        <g transform={`translate(${g.bx} ${g.by}) rotate(${g.housing})`}>
          <rect
            x={-32 * k}
            y={-20 * k}
            width={64 * k}
            height={40 * k}
            rx={20 * k}
            className={tone}
          />
          <rect
            x={-32 * k}
            y={-20 * k}
            width={64 * k}
            height={40 * k}
            rx={20 * k}
            className="cnt-a-line"
          />
          {[-1, 0, 1].map((d) => (
            <circle
              key={d}
              cx={-17 * k + d * 6 * k}
              cy={8 * k}
              r={1.9 * k}
              className="cnt-a-ink"
            />
          ))}
          <path
            d={`M${6 * k} ${-9 * k}h${16 * k}`}
            className="cnt-a-line"
          />
        </g>
        <circle ref={dot} r={width * 0.9} fill={ink} opacity={0} />
        <g ref={pen}>
          <path
            d={`M0 0L${9 * k} ${-3.4 * k}V${3.4 * k}Z`}
            className="cnt-a-ink"
          />
          <rect
            x={9 * k}
            y={-4.4 * k}
            width={g.pen - 9 * k}
            height={8.8 * k}
            rx={2 * k}
            className="cnt-a-body"
          />
          <rect
            x={g.pen * 0.42}
            y={-4.4 * k}
            width={g.pen * 0.18}
            height={8.8 * k}
            className={toneB}
          />
        </g>
        <g ref={upper}>
          <rect
            x={-15 * k}
            y={-14 * k}
            width={g.l1 + 30 * k}
            height={28 * k}
            rx={14 * k}
            className="cnt-a-body"
          />
          <path
            d={`M${24 * k} 0H${g.l1 - 22 * k}`}
            className="cnt-a-line cnt-a-thin"
          />
          {[0, 1, 2].map((d) => (
            <path
              key={d}
              d={`M${g.l1 * 0.5 + (d - 1) * 7 * k} ${-14 * k}v${28 * k}`}
              className="cnt-a-line cnt-a-thin"
            />
          ))}
        </g>
        <g ref={fore}>
          <rect
            x={-11 * k}
            y={-10 * k}
            width={g.l2 + 22 * k}
            height={20 * k}
            rx={10 * k}
            className="cnt-a-body"
          />
          <path
            d={`M${18 * k} ${-3 * k}H${g.l2 - 16 * k}`}
            className="cnt-a-line cnt-a-thin"
          />
        </g>
        <g ref={elbow}>
          <circle r={13 * k} className={toneB} />
          <circle r={13 * k} className="cnt-a-line" />
          <circle r={4 * k} className="cnt-a-ink" />
        </g>
        <g ref={clamp}>
          <circle r={9 * k} className={tone} />
          <circle r={9 * k} className="cnt-a-line" />
          <circle r={2.6 * k} className="cnt-a-ink" />
        </g>
        <g transform={`translate(${g.bx} ${g.by})`}>
          <circle r={17 * k} className="cnt-a-body" />
          <circle r={7 * k} className={toneB} />
          <circle r={7 * k} className="cnt-a-line" />
        </g>
      </g>
    </>
  );
}

export function Script({
  text,
  hand,
  size,
  x = 0,
  y = 0,
  width = 2000,
  align = "left",
  color,
  sw,
  draw,
  pace = 30,
}: {
  text: string;
  hand: RawHandName;
  size: number;
  x?: number;
  y?: number;
  width?: number;
  align?: "left" | "right" | "center";
  color: string;
  sw: number;
  draw?: boolean;
  pace?: number;
}) {
  const lay = cachedLayout(
    `${hand}|${size}|${width}|${align}|${text}`,
    () => layoutText([{ text, align }], hand, size, width),
  );
  if (!draw) {
    return (
      <path
        d={joinStrokes(lay.strokes)}
        transform={`translate(${x} ${y})`}
        className="cnt-stroke"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  let t = 0;
  const rate = size * pace;
  return (
    <g
      transform={`translate(${x} ${y})`}
      className="cnt-wr"
      stroke={color}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {lay.strokes.map((s, i) => {
        const dur = Math.max(0.04, s.len / rate);
        const style = {
          animationDelay: t.toFixed(3) + "s",
          animationDuration: dur.toFixed(3) + "s",
        };
        t += dur + 0.04;
        return (
          <path
            key={i}
            d={s.d}
            pathLength={1}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="cnt-stroke"
            style={style}
          />
        );
      })}
    </g>
  );
}

/** Minimalist RAW gallery stationery cover art for each Motivo (350 x 250). */
export function ReasonCardArt({ id }: { id: RawReasonId }) {
  if (id === "aquisicao") {
    return (
      <g>
        <rect width={350} height={250} fill="#FAF9F6" />
        <rect
          x={14}
          y={14}
          width={322}
          height={222}
          fill="none"
          stroke="#C8C4BA"
          strokeWidth={1.2}
        />
        <rect
          x={244}
          y={26}
          width={76}
          height={98}
          fill="none"
          stroke="#161513"
          strokeWidth={1.4}
        />
        <rect
          x={256}
          y={38}
          width={52}
          height={74}
          fill="#EAE7E0"
          stroke="#9E472A"
          strokeWidth={1.2}
        />
        <text x={30} y={54} className="cnt-cover-mono">
          RAW · ACERVO
        </text>
        <Script
          text="obra original"
          hand="script"
          size={44}
          x={28}
          y={148}
          color="#161513"
          sw={1.9}
        />
      </g>
    );
  }
  if (id === "arquitetura") {
    return (
      <g>
        <rect width={350} height={250} fill="#EFECE5" />
        <path
          d="M14 176H336M14 202H336M238 14V236M276 14V236"
          stroke="#C8C4BA"
          strokeWidth={1}
        />
        <rect
          x={238}
          y={52}
          width={78}
          height={124}
          fill="none"
          stroke="#1D3557"
          strokeWidth={1.6}
        />
        <circle
          cx={277}
          cy={94}
          r={16}
          fill="none"
          stroke="#9E472A"
          strokeWidth={1.5}
        />
        <text x={28} y={48} className="cnt-cover-mono">
          RAW · PROJETOS
        </text>
        <Script
          text="arquitetura"
          hand="script"
          size={44}
          x={28}
          y={114}
          color="#161513"
          sw={1.9}
        />
      </g>
    );
  }
  if (id === "visita") {
    return (
      <g>
        <rect width={350} height={250} fill="#F4F3EF" />
        <rect
          x={14}
          y={14}
          width={322}
          height={222}
          fill="none"
          stroke="#161513"
          strokeOpacity={0.28}
          strokeWidth={1.2}
          strokeDasharray="6 5"
        />
        <rect
          x={256}
          y={26}
          width={62}
          height={76}
          fill="#FAF9F6"
          stroke="#C8C4BA"
          strokeWidth={1.2}
        />
        <rect x={264} y={34} width={46} height={60} fill="#9E472A" />
        <circle
          cx={287}
          cy={64}
          r={11}
          fill="none"
          stroke="#FAF9F6"
          strokeWidth={1.5}
        />
        <path
          d="M204 68c10-6 20 6 30 0s20 6 30 0M204 80c10-6 20 6 30 0s20 6 30 0"
          fill="none"
          stroke="#161513"
          strokeOpacity={0.45}
          strokeWidth={1.1}
        />
        <text x={28} y={54} className="cnt-cover-mono">
          MARINGÁ · PR
        </text>
        <Script
          text="visita ao ateliê"
          hand="casual"
          size={36}
          x={28}
          y={152}
          color="#161513"
          sw={1.8}
        />
      </g>
    );
  }
  return (
    <g>
      <rect width={350} height={250} fill="#161513" />
      <rect
        x={14}
        y={14}
        width={322}
        height={222}
        fill="none"
        stroke="#F4F3EF"
        strokeOpacity={0.28}
        strokeWidth={1.2}
      />
      <text x={30} y={52} className="cnt-cover-mono-light">
        RAW · IMPRENSA
      </text>
      <Script
        text="eventos"
        hand="script"
        size={64}
        x={0}
        y={104}
        width={350}
        align="center"
        color="#F4F3EF"
        sw={2.8}
      />
    </g>
  );
}

/** 3-step editorial line-art drawings adapted to RAW palette. */
export function StepArt({ i }: { i: number }) {
  if (i === 0) {
    return (
      <g className="cnt-line-art">
        <rect x={52} y={22} width={136} height={92} rx={4} className="cnt-f-card" />
        <path d="M30 128h180l-14-14H44Z" className="cnt-f-card" />
        <path d="M70 46h70M70 60h90M70 74h52" className="cnt-thin" />
        <rect
          x={125}
          y={66}
          width={2.4}
          height={14}
          className="cnt-caret cnt-f-acc"
          stroke="none"
        />
        <rect x={142} y={90} width={34} height={12} rx={2} className="cnt-f-acc" />
      </g>
    );
  }
  if (i === 1) {
    return (
      <g className="cnt-line-art">
        <rect
          x={34}
          y={70}
          width={150}
          height={74}
          rx={2}
          transform="rotate(-4 109 107)"
          className="cnt-f-card"
        />
        <path
          d="M54 104c8-12 12 10 20 0s12-10 18 2 10-12 18-4 8 8 14 0"
          className="cnt-ink-prussia cnt-scribble"
          pathLength={1}
        />
        <path
          d="M206 -6C206 20 200 30 196 40"
          className="cnt-tube-o"
          strokeWidth={16}
        />
        <path
          d="M206 -6C206 20 200 30 196 40"
          className="cnt-tube-f"
          strokeWidth={12}
        />
        <g className="cnt-bob">
          <rect
            x={150}
            y={36}
            width={60}
            height={18}
            rx={9}
            transform="rotate(28 196 40)"
            className="cnt-f-card"
          />
          <circle cx={196} cy={40} r={11} className="cnt-f-acc" />
          <circle cx={150} cy={66} r={8} className="cnt-f-sec" />
          <path d="M150 66l-18 26" strokeWidth={6} className="cnt-a-pen" />
          <path d="M132 92l-4 7" strokeWidth={2.2} />
        </g>
      </g>
    );
  }
  return (
    <g className="cnt-line-art">
      <rect x={40} y={36} width={150} height={98} rx={3} className="cnt-f-card" />
      <path d="M40 40l75 52 75-52" />
      <rect x={150} y={46} width={28} height={32} className="cnt-f-acc" />
      <path
        d="M118 54c6-5 12 5 18 0s12 5 18 0M118 64c6-5 12 5 18 0s12 5 18 0"
        className="cnt-thin"
      />
      <path d="M58 104h40M58 114h56" className="cnt-ink-prussia" />
      <path
        d="M200 70h22M206 84h22M196 98h14"
        className="cnt-s-sec"
        strokeWidth={2.4}
      />
    </g>
  );
}

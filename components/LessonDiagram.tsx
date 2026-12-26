// components/LessonDiagram.tsx
// Har bir dars uchun SVG sxema. Kengligi 360 birlik: telefonda ham yozuvlar o'qiladi.
// Ranglar tailwind.config.ts dagi nomlar orqali beriladi (fill-neon, stroke-info ...).
import type { ReactNode } from "react";
import type { LessonSlug } from "@/lib/lessons";

type TextProps = {
  x: number;
  y: number;
  children: ReactNode;
  className?: string;
  anchor?: "start" | "middle" | "end";
  size?: number;
};

function Label({ x, y, children, className = "fill-ink", anchor = "middle", size = 13 }: TextProps) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} className={className}>
      {children}
    </text>
  );
}

function Box(props: { x: number; y: number; w: number; h?: number; label: string; className?: string }) {
  const { x, y, w, h = 34, label, className = "stroke-neon" } = props;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} className={`fill-base ${className}`} />
      <Label x={x + w / 2} y={y + h / 2 + 4.5}>{label}</Label>
    </g>
  );
}

/** Uchi (x2, y2) nuqtaga qaragan strelka. */
function Arrow(props: { x1: number; y1: number; x2: number; y2: number; className?: string; dashed?: boolean }) {
  const { x1, y1, x2, y2, className = "stroke-neon", dashed } = props;
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g className={`fill-none ${className}`} strokeWidth={1.5}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? "4 4" : undefined} />
      <path d="M-7 -4L0 0L-7 4" transform={`translate(${x2} ${y2}) rotate(${angle})`} />
    </g>
  );
}

const Lifelines = ({ height }: { height: number }) => (
  <g className="stroke-muted/50">
    <line x1={50} y1={38} x2={50} y2={height} />
    <line x1={310} y1={38} x2={310} y2={height} />
  </g>
);

const NetworkDiagram = () => (
  <>
    <Box x={130} y={4} w={100} label="Skaner" />
    {[
      { x: 45, ip: ".10", up: true },
      { x: 135, ip: ".55", up: false },
      { x: 225, ip: ".101", up: true },
      { x: 315, ip: ".200", up: false },
    ].map(({ x, ip, up }) => (
      <g key={ip}>
        <Arrow
          x1={180}
          y1={38}
          x2={x}
          y2={126}
          dashed={!up}
          className={up ? "stroke-neon" : "stroke-muted"}
        />
        <Box x={x - 34} y={130} w={68} label={ip} className={up ? "stroke-neon" : "stroke-muted"} />
        <Label x={x} y={184} className={up ? "fill-neon" : "fill-muted"}>
          {up ? "faol" : "jim"}
        </Label>
      </g>
    ))}
  </>
);

const PortDiagram = () => (
  <>
    <Lifelines height={300} />
    <Box x={4} y={4} w={92} label="Skaner" />
    <Box x={264} y={4} w={92} label="Server" />
    {[
      { y: 78, port: "80-port", reply: "SYN-ACK", state: "ochiq", stroke: "stroke-neon", fill: "fill-neon" },
      { y: 164, port: "443-port", reply: "RST", state: "yopiq", stroke: "stroke-info", fill: "fill-info" },
      { y: 250, port: "3306-port", reply: null, state: "filtrlangan", stroke: "stroke-muted", fill: "fill-muted" },
    ].map(({ y, port, reply, state, stroke, fill }) => (
      <g key={port}>
        <Label x={180} y={y - 7}>{`SYN, ${port}`}</Label>
        {/* Filtrlangan portda paket serverga yetib bormaydi */}
        <Arrow x1={50} y1={y} x2={reply ? 306 : 236} y2={y} className="stroke-ink" />
        {reply ? (
          <Arrow x1={310} y1={y + 30} x2={54} y2={y + 30} className={stroke} />
        ) : (
          <line x1={242} y1={y - 12} x2={242} y2={y + 12} strokeWidth={3} className="stroke-muted" />
        )}
        <Label x={180} y={y + 23} className={fill}>
          {reply ? `${reply}: ${state}` : `javob yo‘q: ${state}`}
        </Label>
      </g>
    ))}
  </>
);

const DnsDiagram = () => (
  <>
    <Box x={4} y={4} w={104} label="Brauzer" />
    <Box x={4} y={88} w={104} label="Resolver" />
    <Arrow x1={36} y1={38} x2={36} y2={84} />
    <Label x={30} y={66} anchor="end" size={12}>nom</Label>
    <Arrow x1={76} y1={88} x2={76} y2={42} className="stroke-info" />
    <Label x={82} y={66} anchor="start" className="fill-info" size={12}>IP</Label>
    <Label x={56} y={140} className="fill-muted" size={12}>TTL tugaguncha</Label>
    <Label x={56} y={156} className="fill-muted" size={12}>eslab qoladi</Label>
    {/* Resolver serverlardan navbat bilan so‘raydi, ular bir-biriga murojaat qilmaydi */}
    {[
      { y: 4, name: "Root", reply: ".com serverini aytadi", step: { x: 146, y: 54 } },
      { y: 88, name: ".com TLD", reply: "NS serverini aytadi", step: { x: 157, y: 98 } },
      { y: 172, name: "Autoritativ server", reply: "77.88.44.242", step: { x: 146, y: 166 } },
    ].map(({ y, name, reply, step }, index) => (
      <g key={name}>
        <Arrow x1={108} y1={105} x2={202} y2={y + 17} />
        <Label {...step} className="fill-neon">{index + 1}</Label>
        <Box x={206} y={y} w={150} label={name} />
        <Label x={281} y={y + 50} className={index === 2 ? "fill-info" : "fill-muted"} size={12}>
          {reply}
        </Label>
      </g>
    ))}
  </>
);

const HttpDiagram = () => (
  <>
    <Lifelines height={196} />
    <Box x={4} y={4} w={92} label="Brauzer" />
    <Box x={264} y={4} w={92} label="Server" />
    <Label x={180} y={72} className="fill-neon">GET /darslar</Label>
    <Arrow x1={50} y1={82} x2={306} y2={82} />
    <Label x={180} y={100} className="fill-muted" size={12}>metod, manzil, sarlavhalar</Label>
    <Label x={180} y={148} className="fill-info">200 OK</Label>
    <Arrow x1={310} y1={158} x2={54} y2={158} className="stroke-info" />
    <Label x={180} y={176} className="fill-muted" size={12}>sarlavhalar, HTML sahifa</Label>
  </>
);

const TlsDiagram = () => (
  <>
    <Lifelines height={270} />
    <Box x={4} y={4} w={92} label="Brauzer" />
    <Box x={264} y={4} w={92} label="Server" />
    <Label x={180} y={68} className="fill-neon">ClientHello, SNI</Label>
    <Arrow x1={50} y1={77} x2={306} y2={77} />
    <Label x={180} y={106} className="fill-info">ServerHello, sertifikat</Label>
    <Arrow x1={310} y1={115} x2={54} y2={115} className="stroke-info" />
    {/* Kalit ikkala tomonda birga hosil bo‘ladi, shuning uchun strelka ikki tomonga qaragan */}
    <Label x={180} y={144}>kalit almashinuvi</Label>
    <Arrow x1={180} y1={153} x2={306} y2={153} className="stroke-ink" />
    <Arrow x1={180} y1={153} x2={54} y2={153} className="stroke-ink" />
    <rect x={26} y={172} width={308} height={98} rx={6} className="fill-neon/10 stroke-neon" strokeDasharray="5 4" />
    <Label x={180} y={190} className="fill-muted" size={12}>shifrlangan kanal</Label>
    <Label x={180} y={212} className="fill-neon">GET /</Label>
    <Arrow x1={50} y1={220} x2={306} y2={220} />
    <Label x={180} y={244} className="fill-info">200 OK</Label>
    <Arrow x1={310} y1={252} x2={54} y2={252} className="stroke-info" />
  </>
);

const EnumerationDiagram = () => (
  <>
    {[
      ["Host", "192.168.56.101"],
      ["Port", "80/tcp ochiq"],
      ["Xizmat", "http"],
      ["Versiya", "Apache 2.2.8"],
      ["Tavsiya", "yangi versiyaga o‘tish"],
    ].map(([name, value], index) => {
      const y = 4 + index * 56;
      return (
        <g key={name}>
          <Box x={4} y={y} w={96} label={name} />
          <Label x={120} y={y + 21.5} anchor="start" className={index === 4 ? "fill-neon" : "fill-ink"}>
            {value}
          </Label>
          {index < 4 && <Arrow x1={52} y1={y + 34} x2={52} y2={y + 53} />}
        </g>
      );
    })}
  </>
);

const HashDiagram = () => (
  <>
    {[
      { x: 4, text: "salom", hash: ["038f270c", "a678c66f", "..."], className: "stroke-neon", fill: "fill-neon" },
      { x: 200, text: "Salom", hash: ["441f71d4", "8aacacdc", "..."], className: "stroke-info", fill: "fill-info" },
    ].map(({ x, text, hash, className, fill }) => (
      <g key={text}>
        <Box x={x} y={4} w={156} label={text} className={className} />
        <Arrow x1={x + 78} y1={38} x2={x + 78} y2={62} className={className} />
        <Box x={x} y={66} w={156} label="SHA-256" className="stroke-muted" />
        <Arrow x1={x + 78} y1={100} x2={x + 78} y2={124} className={className} />
        <rect x={x} y={128} width={156} height={72} rx={4} className={`fill-base ${className}`} />
        {hash.map((part, index) => (
          <Label key={part} x={x + 78} y={150 + index * 19} className={fill}>{part}</Label>
        ))}
      </g>
    ))}
  </>
);

const EncodingDiagram = () => (
  <>
    {[
      ["H", "01001000"],
      ["i", "01101001"],
      ["!", "00100001"],
    ].map(([char, bits], index) => {
      const x = 4 + index * 120;
      return (
        <g key={char}>
          <Box x={x} y={4} w={112} label={char} />
          <Label x={x + 56} y={62}>{bits}</Label>
        </g>
      );
    })}
    <Arrow x1={180} y1={74} x2={180} y2={98} className="stroke-muted" />
    <Label x={194} y={91} anchor="start" className="fill-muted" size={12}>6 bitdan bo‘lish</Label>
    {[
      ["010010", "S"],
      ["000110", "G"],
      ["100100", "k"],
      ["100001", "h"],
    ].map(([bits, char], index) => {
      const x = 4 + index * 90;
      return (
        <g key={char}>
          <Label x={x + 41} y={120}>{bits}</Label>
          <Arrow x1={x + 41} y1={128} x2={x + 41} y2={148} className="stroke-info" />
          <Box x={x} y={152} w={82} label={char} className="stroke-info" />
        </g>
      );
    })}
  </>
);

const DIAGRAMS: Record<LessonSlug, { height: number; Content: () => ReactNode }> = {
  "tarmoq-skaneri": { height: 192, Content: NetworkDiagram },
  "port-skan": { height: 304, Content: PortDiagram },
  dns: { height: 230, Content: DnsDiagram },
  "http-sorovlar": { height: 200, Content: HttpDiagram },
  tls: { height: 274, Content: TlsDiagram },
  enumeration: { height: 266, Content: EnumerationDiagram },
  hashing: { height: 204, Content: HashDiagram },
  encoding: { height: 190, Content: EncodingDiagram },
};

export function LessonDiagram({ slug, caption }: { slug: LessonSlug; caption: string }) {
  const { height, Content } = DIAGRAMS[slug];
  return (
    <figure className="card p-4 sm:p-6">
      {/* Mazmuni pastdagi izohda to'liq aytilgan, shuning uchun rasm yashiriladi */}
      <svg viewBox={`0 0 360 ${height}`} aria-hidden="true" className="mx-auto w-full max-w-lg">
        <Content />
      </svg>
      <figcaption className="mt-5 text-sm leading-relaxed text-muted">{caption}</figcaption>
    </figure>
  );
}

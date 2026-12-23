/*
 * Hand-drawn SVG diagrams of general database concepts.
 * They are illustrations of the disciplines — not depictions of any employer's systems.
 */
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { EASE } from "@/components/animations/easing";
import { cn } from "@/lib/utils";

type DiagramProps = { active: boolean };

const stroke = (on: boolean, tone: "gold" | "azure" = "azure") =>
  cn("transition-[stroke] duration-700", on ? (tone === "gold" ? "stroke-gold" : "stroke-azure") : "stroke-ivory/25");

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 400 250" role="img" aria-label={label} fill="none" className="h-auto w-full font-mono text-[12px] sm:text-[11px] md:text-[12px] lg:text-[11px] xl:text-[10px] 2xl:text-[9.5px]">
      {children}
    </svg>
  );
}

function Label({
  x,
  y,
  children,
  anchor = "start",
  className = "fill-silver",
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  className?: string;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} className={cn("transition-[fill] duration-700", className)}>
      {children}
    </text>
  );
}

function Packet({ path, delay = "0s", duration = "2.4s", className = "fill-azure" }: { path: string; delay?: string; duration?: string; className?: string }) {
  return (
    <circle r="3.2" className={className} opacity="0">
      <animateMotion path={path} dur={duration} begin={delay} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur={duration} begin={delay} repeatCount="indefinite" />
    </circle>
  );
}

/* A — the same relationship modelled relationally and as a document */
export function SchemaDiagram({ active }: DiagramProps) {
  const table = (y: number, name: string, rows: [string, string?][], highlight?: number) => (
    <g>
      <rect x="8" y={y} width="142" height="82" className="stroke-ivory/25" />
      <rect x="8" y={y} width="142" height="22" className="fill-ivory/[0.07] stroke-ivory/25" />
      <Label x={16} y={y + 15} className="fill-ivory">
        {name}
      </Label>
      {rows.map(([column, key], index) => (
        <g key={column}>
          {index === highlight && (
            <rect
              x="9"
              y={y + 24 + index * 18}
              width="140"
              height="18"
              className={cn("transition-[fill] duration-700", active ? "fill-gold/20" : "fill-transparent")}
            />
          )}
          <Label x={16} y={y + 37 + index * 18}>
            {column}
          </Label>
          {key && (
            <Label x={142} y={y + 37 + index * 18} anchor="end" className="fill-gold">
              {key}
            </Label>
          )}
        </g>
      ))}
    </g>
  );

  const lines = ["{", ' _id: ObjectId(…),', " customer: {", '   name: "…"', " },", " items: [", '  { sku: "…", qty: 1 },', '  { sku: "…", qty: 2 }', " ]", "}"];

  return (
    <Frame label="Schema diagram: customers and orders tables joined by a foreign key, beside the same order stored as one nested document.">
      {table(8, "customers", [["customer_id", "PK"], ["name"], ["created_at"]])}
      {table(136, "orders", [["order_id", "PK"], ["customer_id", "FK"], ["total"]], 1)}
      {/* one-to-many, crow's-foot notation */}
      <path d="M40 90v46M33 98h14M40 126l-7 10M40 126l7 10" className={stroke(active, "gold")} />
      <Label x={52} y={117}>
        1 : N
      </Label>

      <rect x="206" y="8" width="186" height="210" className={stroke(active, "gold")} />
      <rect x="206" y="8" width="186" height="22" className="fill-ivory/[0.07]" />
      <Label x={216} y={23} className="fill-ivory">
        orders · document
      </Label>
      <rect
        x="216"
        y="69"
        width="166"
        height="53"
        className={cn("transition-[fill] duration-700", active ? "fill-gold/15" : "fill-transparent")}
      />
      {lines.map((line, index) => (
        <text key={index} x="214" y={48 + index * 17} style={{ whiteSpace: "pre" }} className={index >= 2 && index <= 4 ? "fill-ivory" : "fill-silver"}>
          {line}
        </text>
      ))}

      <motion.path
        d="M150 180C180 180 176 92 206 92"
        strokeDasharray="4 4"
        className={stroke(active)}
        initial={false}
        animate={{ opacity: active ? 1 : 0.6 }}
      />
      <Label x={8} y={240}>
        relational · reference
      </Label>
      <Label x={392} y={240} anchor="end">
        document · embed
      </Label>
    </Frame>
  );
}

/* B — RMAN style backup chain and point-in-time recovery */
export function RecoveryDiagram({ active }: DiagramProps) {
  const redo = Array.from({ length: 28 }, (_, index) => 66 + index * 10);
  return (
    <Frame label="Backup chain: a level 0 full backup, level 1 incrementals and archived redo logs, used to recover to a chosen point before a failure.">
      <Label x={8} y={16}>
        1 restore L0
      </Label>
      <Label x={134} y={16}>
        2 apply L1
      </Label>
      <Label x={258} y={16}>
        3 replay redo
      </Label>

      <path d="M8 180h384M386 176l6 4-6 4" className="stroke-ivory/30" />
      <Label x={392} y={200} anchor="end">
        time
      </Label>

      <rect x="28" y="66" width="34" height="114" className={cn(stroke(active, "gold"), "fill-gold/10")} />
      <Label x={45} y={84} anchor="middle" className="fill-ivory">
        L0
      </Label>
      <Label x={45} y={200} anchor="middle">
        full
      </Label>

      {[124, 218].map((x) => (
        <g key={x}>
          <rect x={x} y="126" width="22" height="54" className={cn(stroke(active), "fill-azure/10")} />
          <Label x={x + 11} y={143} anchor="middle" className="fill-ivory">
            L1
          </Label>
          <Label x={x + 11} y={200} anchor="middle">
            incr
          </Label>
        </g>
      ))}

      {redo.map((x) => (
        <path key={x} d={`M${x} 184v7`} className={cn("transition-[stroke] duration-500", active && x <= 318 ? "stroke-gold" : "stroke-ivory/25")} />
      ))}
      <Label x={66} y={220}>
        archived redo logs
      </Label>

      <path d="M318 40v158" strokeDasharray="3 4" className="stroke-gold" />
      <Label x={318} y={34} anchor="middle" className="fill-gold">
        recover to here
      </Label>

      <path d="m352 146 14 14m0-14-14 14" className="stroke-ivory/60" />
      <Label x={359} y={136} anchor="middle">
        failure
      </Label>

      <motion.path
        d="M45 66C80 36 118 84 135 126C160 84 204 84 229 126C254 92 304 110 318 178"
        className="stroke-azure"
        strokeWidth="1.4"
        initial={false}
        animate={{ pathLength: active ? 1 : 0, opacity: active ? 1 : 0 }}
        transition={{ duration: 1.8, ease: EASE }}
      />
    </Frame>
  );
}

/* C — a three-member MongoDB replica set */
export function ReplicaSetDiagram({ active }: DiagramProps) {
  const reduced = useReducedMotion();
  const node = (x: number, y: number, title: string, primary = false) => (
    <g>
      <rect
        x={x}
        y={y}
        width="132"
        height="46"
        className={cn(stroke(active, primary ? "gold" : "azure"), primary ? "fill-gold/10" : "fill-ivory/[0.03]")}
      />
      <Label x={x + 66} y={y + 21} anchor="middle" className="fill-ivory">
        {title}
      </Label>
      <Label x={x + 66} y={y + 36} anchor="middle">
        mongod
      </Label>
    </g>
  );
  return (
    <Frame label="Replica set: the application writes to the primary; two secondaries replicate the primary's oplog and exchange heartbeats.">
      <rect x="146" y="6" width="108" height="28" className="stroke-ivory/25" />
      <Label x={200} y={24} anchor="middle" className="fill-ivory">
        application
      </Label>
      <path d="M200 34v48M196 76l4 6 4-6" className={stroke(active)} />
      <Label x={208} y={62}>
        writes
      </Label>

      {node(134, 82, "PRIMARY", true)}
      {node(12, 182, "SECONDARY")}
      {node(256, 182, "SECONDARY")}

      <path d="M160 128 86 182M86 174v8h8" className={stroke(active)} />
      <path d="M240 128l74 54M306 182h8v-8" className={stroke(active)} />
      <Label x={96} y={150} anchor="end">
        oplog
      </Label>
      <Label x={304} y={150}>
        oplog
      </Label>

      <path d="M144 205h112" strokeDasharray="3 5" className="stroke-ivory/35" />
      <Label x={200} y={198} anchor="middle">
        heartbeat
      </Label>

      {active && !reduced && (
        <>
          <Packet path="M200 34v48" duration="1.4s" className="fill-emerald" />
          <Packet path="M160 128 86 182" delay="0.7s" className="fill-azure" />
          <Packet path="M240 128l74 54" delay="0.7s" className="fill-azure" />
        </>
      )}
    </Frame>
  );
}

/* D — a gated operations pipeline running against Linux hosts */
export function PipelineDiagram({ active }: DiagramProps) {
  const reduced = useReducedMotion();
  const stages = ["trigger", "check", "backup", "apply", "verify"];
  return (
    <Frame label="Automation pipeline: trigger, check, backup, apply and verify stages in Jenkins, running Python tasks against Linux database hosts.">
      <Label x={8} y={16}>
        jenkins pipeline
      </Label>
      {stages.map((stage, index) => {
        const x = 8 + index * 80;
        return (
          <g key={stage}>
            <motion.rect
              x={x}
              y="28"
              width="64"
              height="44"
              strokeWidth="1"
              initial={false}
              animate={{
                stroke: active ? "#a78bfa" : "rgba(251,248,242,0.25)",
                fill: active ? "rgba(167,139,250,0.12)" : "rgba(251,248,242,0.02)",
              }}
              transition={{ duration: 0.4, delay: active ? index * 0.22 : 0 }}
            />
            <Label x={x + 32} y={54} anchor="middle" className="fill-ivory">
              {stage}
            </Label>
            {index < stages.length - 1 && <path d={`M${x + 64} 50h16M${x + 75} 46l5 4-5 4`} className="stroke-ivory/30" />}
          </g>
        );
      })}

      {/* fan-out from "apply" to hosts */}
      <path d="M280 72v54M80 126h240M80 126v40M200 126v40M320 126v40" className={stroke(active)} />
      <Label x={8} y={104}>
        python tasks
      </Label>
      {[40, 160, 280].map((x, index) => (
        <g key={x}>
          <rect x={x} y="166" width="80" height="52" className="stroke-ivory/25" />
          {[178, 188].map((y) => (
            <path key={y} d={`M${x + 10} ${y}h46`} className="stroke-ivory/20" />
          ))}
          <motion.rect
            x={x + 64}
            y="175"
            width="6"
            height="6"
            initial={false}
            animate={{ fill: active ? "#34d399" : "rgba(251,248,242,0.2)" }}
            transition={{ delay: active ? 1.1 + index * 0.15 : 0 }}
          />
          <Label x={x + 40} y={208} anchor="middle">
            db-0{index + 1}
          </Label>
        </g>
      ))}
      <Label x={392} y={240} anchor="end">
        linux hosts
      </Label>
      <motion.path
        d="m360 86 6 6 12-13"
        className="stroke-emerald"
        strokeWidth="1.6"
        initial={false}
        animate={{ pathLength: active ? 1 : 0, opacity: active ? 1 : 0 }}
        transition={{ duration: 0.5, delay: active ? 1.2 : 0 }}
      />

      {active && !reduced && (
        <>
          <Packet path="M280 72v54H80v40" className="fill-violet" />
          <Packet path="M280 72v54h-80v40" delay="0.3s" className="fill-coral" />
          <Packet path="M280 72v54h40v40" delay="0.6s" className="fill-azure" />
        </>
      )}
    </Frame>
  );
}

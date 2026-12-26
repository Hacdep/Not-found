// components/SubnetTool.tsx
// Subnet kalkulyatori: manzil yozilishi bilan tarmoq, broadcast va hostlar oralig‘i yangilanadi.
"use client";

import { useMemo, useState } from "react";
import { ResultList } from "@/components/ResultList";
import { type SubnetInfo, subnetInfo } from "@/lib/subnet";

const rowsOf = (info: SubnetInfo): [string, string][] => [
  ["Tarmoq manzili", info.network],
  ["Broadcast", info.broadcast],
  ["Maska", `${info.mask} (/${info.prefix})`],
  ["Wildcard", info.wildcard],
  [
    "Hostlar oralig‘i",
    info.hosts === 1 ? info.firstHost : `${info.firstHost} – ${info.lastHost}`,
  ],
  ["Hostlar soni", String(info.hosts)],
  ["Jami manzillar", String(info.addresses)],
  ["Turi", info.isPrivate ? "Xususiy" : "Ommaviy"],
];

export function SubnetTool() {
  const [input, setInput] = useState("192.168.1.10/24");
  const info = useMemo(() => subnetInfo(input), [input]);

  return (
    <div className="card p-5 sm:p-6">
      <label htmlFor="subnet-input" className="mb-2 block text-sm">
        IP manzil yoki CIDR
      </label>
      <input
        id="subnet-input"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="192.168.1.10/24"
        spellCheck={false}
        autoCapitalize="none"
        autoComplete="off"
        aria-invalid={info === null}
        aria-describedby="subnet-hint subnet-error"
        className="block w-full rounded border border-neon/60 bg-base p-3 aria-invalid:border-danger"
      />
      <p id="subnet-hint" className="mt-2 text-sm leading-relaxed text-muted">
        Misollar: 10.0.0.5/8, 172.16.5.4/12, 192.168.1.0/255.255.255.0
      </p>
      <p id="subnet-error" role="status" className="mt-2 min-h-6 text-sm text-danger">
        {info ? "" : "Manzil noto‘g‘ri. Misol: 192.168.1.10/24"}
      </p>
      {info && <ResultList rows={rowsOf(info)} />}
    </div>
  );
}

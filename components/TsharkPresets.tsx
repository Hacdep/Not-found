// components/TsharkPresets.tsx
// Wireshark sahifasidagi tayyor filtrlar va mashq uchun namuna pcap fayli.
import { CopyButton } from "@/components/CopyButton";
import { TSHARK_PRESETS, tsharkCommand } from "@/lib/tsharkPresets";

export function TsharkPresets() {
  return (
    <div className="space-y-5">
      <h3 className="pt-2 text-lg font-bold">Tayyor tshark filtrlari</h3>
      <p>
        Filtrni Wireshark oynasining tepasidagi qatorga yozing. Nusxalash tugmasi esa uning
        terminal uchun to‘liq buyrug‘ini beradi: <code className="text-neon">fayl.pcap</code>{" "}
        o‘rniga o‘z faylingiz nomini qo‘ying.
      </p>
      <ul className="divide-y divide-neon/15 rounded border border-neon/25 bg-base">
        {TSHARK_PRESETS.map(({ title, filter, note }) => (
          <li
            key={filter}
            className="grid gap-3 p-4 text-sm leading-relaxed sm:grid-cols-[1fr_auto] sm:items-center"
          >
            <div className="min-w-0">
              <p className="font-bold">{title}</p>
              <code className="text-neon wrap-anywhere">{filter}</code>
              <p className="mt-1 text-muted">{note}</p>
            </div>
            <CopyButton text={tsharkCommand(filter)} label={`${title}: tshark buyrug‘ini nusxalash`} />
          </li>
        ))}
      </ul>
      <p>
        <a href="/samples/namuna.pcap" download className="link">
          Namuna pcap faylini yuklab olish
        </a>
      </p>
      <p>
        Wireshark’da ochib, yuqoridagi filtrlarni sinab ko‘ring. Ichida to‘qqizta paket bor: DNS
        so‘rovi va javobi, TCP ulanishi, bitta HTTP sahifa va ping. 404, POST, Authorization, TLS va
        ARP filtrlari bu faylda hech narsa topmaydi.
      </p>
    </div>
  );
}

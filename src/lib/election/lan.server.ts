import { networkInterfaces } from "node:os";

export function lanIPv4(): string | null {
  const candidates: { name: string; address: string }[] = [];
  for (const [name, list] of Object.entries(networkInterfaces())) {
    for (const net of list ?? []) {
      const v4 = net.family === "IPv4";
      if (!v4 || net.internal || net.address.startsWith("169.254.")) continue;
      candidates.push({ name, address: net.address });
    }
  }
  const virtual = /docker|vmware|virtualbox|vbox|vethernet|wsl|hyper-v|bluetooth|npcap|loopback/i;
  const usable = candidates.filter(
    (item) => !virtual.test(item.name) && !item.address.startsWith("192.168.56.") && !item.address.startsWith("172.17."),
  );
  const pool = usable.length > 0 ? usable : candidates;
  const wifi = pool.find((item) => /wi-?fi|wlan|wireless|en0|eth|en1/i.test(item.name));
  return (wifi ?? pool[0])?.address ?? null;
}

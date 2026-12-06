import type { Branch } from "@/config/site";

export function branchMapsUrl(branch: Branch): string {
  if (branch.mapsUrl) return branch.mapsUrl;
  const query = `${branch.name}, ${branch.address}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function branchTelHref(branch: Branch): string {
  return `tel:+${branch.phone.replace(/\D/g, "").replace(/^0/, "91")}`;
}

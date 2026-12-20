const COUNTRY_ISO_MAP: Record<string, string> = {
  india: "IN",
  germany: "DE",
  sweden: "SE",
  "united kingdom": "UK",
  uk: "UK",
  canada: "CA",
  australia: "AU",
  "south korea": "KR",
  korea: "KR",
  "united states": "US",
  usa: "US",
};

export function toCountryIso(country: string): string {
  const key = country.trim().toLowerCase();
  if (COUNTRY_ISO_MAP[key]) return COUNTRY_ISO_MAP[key];
  const cleaned = country.replace(/[^a-zA-Z]/g, "").toUpperCase();
  return cleaned.slice(0, 2) || "GL";
}

/**
 * Generates a GST-style Partner Code:
 * e.g. GEA-IN-26-P001
 */
export function generatePartnerCode(
  country: string,
  sequence: number,
  yearTwoDigits = "26"
): string {
  const iso = toCountryIso(country);
  const seq = String(Math.max(1, sequence)).padStart(3, "0");
  return `GEA-${iso}-${yearTwoDigits}-P${seq}`;
}

/**
 * Generates a GST-style Student Application ID:
 * Encodes Year + Partner Token + Destination Country + Global Sequence
 * e.g. GEA-26-P001-SE-0001
 */
export function generateGstStudentAppId(params: {
  partnerCode: string;
  destinationCountry: string;
  sequence: number;
  yearTwoDigits?: string;
}): string {
  const yr = params.yearTwoDigits ?? "26";
  const partnerSegment = params.partnerCode.split("-").pop() ?? "P001";
  const destIso = toCountryIso(params.destinationCountry);
  const seq = String(Math.max(1, params.sequence)).padStart(4, "0");
  return `GEA-${yr}-${partnerSegment}-${destIso}-${seq}`;
}

/**
 * Generates a deterministic simulated SHA-256 fingerprint for single-entry storage deduplication.
 */
export function generateSimulatedSha256(fileName: string, sizeLabel: string): string {
  const seed = `${fileName}|${sizeLabel}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, "0");
  return `sha256:${hex}e4c9a12b`;
}

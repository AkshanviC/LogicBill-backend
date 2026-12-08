const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

// shared by create and update: returns { error } or { data }
export const pickClientFields = (body, { partial }) => {
  const data = {};
  const { name, displayName, gstNo, address } = body;

  if (name !== undefined || !partial) {
    if (typeof name !== "string" || !name.trim()) return { error: "name is required and must be a non-empty string" };
    data.name = name.trim();
  }
  if (displayName !== undefined) data.displayName = String(displayName ?? "").trim() || null;
  if (address !== undefined) data.address = String(address ?? "").trim() || null;
  if (gstNo !== undefined) {
    const g = String(gstNo ?? "").trim().toUpperCase();
    if (g && !GSTIN_RE.test(g)) return { error: "gstNo must be a valid 15-character GSTIN" };
    data.gstNo = g || null;
  }
  return { data };
};
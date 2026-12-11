import type { Attribute, AttributeValue } from "@/lib/db";

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as JsonRecord : null;
}

function first(record: JsonRecord, keys: string[]) {
  for (const key of keys) if (record[key] !== undefined && record[key] !== null) return record[key];
  return undefined;
}

function normalizeValue(value: unknown, fallbackAttributeId: string | number): AttributeValue | null {
  const record = asRecord(value);
  if (!record) return null;
  const metadata = asRecord(record.metadata);
  const id = first(record, ["id", "_id", "valueId"]);
  const text = first(record, ["value", "name", "label"]);
  if (id == null || text == null) return null;
  return {
    id: String(id),
    attribute_id: String(first(record, ["attribute_id", "attributeId"]) ?? fallbackAttributeId),
    value: String(text),
    slug: String(record.slug ?? ""),
    color_hex: first(record, ["color_hex", "colorHex"]) == null && metadata?.colorHex == null
      ? undefined
      : String(first(record, ["color_hex", "colorHex"]) ?? metadata?.colorHex),
    metadata: metadata?.colorHex == null ? undefined : { colorHex: String(metadata.colorHex) },
    created_at: String(first(record, ["created_at", "createdAt"]) ?? ""),
  };
}

function normalizeAttribute(value: unknown): Attribute | null {
  const record = asRecord(value);
  if (!record) return null;
  const id = first(record, ["id", "_id", "attributeId"]);
  const name = first(record, ["name", "title"]);
  if (id == null || name == null) return null;
  const typeValue = String(first(record, ["type", "input_type", "inputType"]) ?? "select").toLowerCase();
  const type: Attribute["type"] = typeValue === "color" || typeValue === "text" ? typeValue : "select";
  const rawValues = first(record, ["values", "attributeValues", "attribute_values"]);
  return {
    id: String(id),
    name: String(name),
    slug: String(record.slug ?? ""),
    type,
    values: Array.isArray(rawValues) ? rawValues.map(item => normalizeValue(item, String(id))).filter((item): item is AttributeValue => item !== null) : [],
    created_at: String(first(record, ["created_at", "createdAt"]) ?? ""),
    updated_at: String(first(record, ["updated_at", "updatedAt"]) ?? ""),
  };
}

export function normalizeAttributeList(payload: unknown): Attribute[] {
  if (Array.isArray(payload)) return payload.map(normalizeAttribute).filter((item): item is Attribute => item !== null);
  const record = asRecord(payload);
  if (!record) return [];
  for (const key of ["attributes", "data", "items", "results"]) {
    if (record[key] !== undefined) {
      const result = normalizeAttributeList(record[key]);
      if (result.length) return result;
    }
  }
  const single = normalizeAttribute(payload);
  return single ? [single] : [];
}

export function normalizeAttributeValue(payload: unknown, fallbackAttributeId: string | number): AttributeValue | null {
  const record = asRecord(payload);
  if (record) {
    for (const key of ["attributeValue", "value", "data", "result"]) {
      if (record[key] !== undefined && typeof record[key] === "object") {
        const nested = normalizeValue(record[key], fallbackAttributeId);
        if (nested) return nested;
      }
    }
  }
  return normalizeValue(payload, fallbackAttributeId);
}

type ValueLike = string | number | null | undefined;

export type LoadingAllocationLike = {
  loading_id?: ValueLike;
  ctns?: ValueLike;
  loading_date?: ValueLike;
  note?: ValueLike;
};

export type OrderLineLike = {
  line_id?: ValueLike;
  line_number?: ValueLike;
  product_ref?: ValueLike;
  customer_id?: ValueLike;
  customer_name?: ValueLike;
  marka?: ValueLike;
  detail1?: ValueLike;
  detail2?: ValueLike;
  detail3?: ValueLike;
  ctns?: ValueLike;
  pcs_per_ctn?: ValueLike;
  total_pcs?: ValueLike;
  rate_per_pcs?: ValueLike;
  line_amount?: ValueLike;
  product_loading_date?: ValueLike;
  loading_allocations?: LoadingAllocationLike[] | null;
  product_photo_url?: ValueLike;
  dimension_photo_url?: ValueLike;
};

export type OrderLike = {
  order_id?: ValueLike;
  order_number?: ValueLike;
  order_prefix?: ValueLike;
  order_sequence_number?: ValueLike;
  master_loading_date?: ValueLike;
  order_products_json?: OrderLineLike[] | null;
};

export const textValue = (value: unknown) => (value == null ? "" : String(value));

export const normalizeOrderSeriesLabel = (...values: unknown[]) => {
  for (const value of values) {
    const source = textValue(value).trim();
    if (!source) continue;
    const normalizedWhitespace = source.replace(/\s+/g, " ").trim();
    const seriesBeforeNumber = normalizedWhitespace.match(/^(.+?)(?:\s*-\s*|\s+)(\d+)\s*$/)?.[1]?.trim();
    if (seriesBeforeNumber) return seriesBeforeNumber.toUpperCase();
    const cleaned = normalizedWhitespace.replace(/[^A-Za-z\s-]/g, " ").replace(/\s+/g, " ").trim();
    if (cleaned) return cleaned.toUpperCase();
  }
  return "";
};

export const getOrderSeriesLabel = (order: Pick<OrderLike, "order_number" | "order_prefix">) =>
  normalizeOrderSeriesLabel(order.order_number, order.order_prefix);

export const formatOrderSeriesSuggestion = (seriesLabel: string, nextNumber: number) =>
  `${seriesLabel}-${Math.max(1, nextNumber)}`;

export const extractOrderSequenceNumber = (orderNumber: unknown) => {
  const match = textValue(orderNumber).trim().match(/(\d+)\s*$/);
  return match ? String(Number(match[1])) : "";
};

export const getDefaultMarkaFromSeries = (seriesLabel: unknown) => {
  const normalized = normalizeOrderSeriesLabel(seriesLabel);
  return normalized ? `${normalized} - ` : "";
};

export const getLineKey = (line: Pick<OrderLineLike, "line_id"> | null | undefined, index: number) =>
  textValue(line?.line_id).trim() || `line-${index}`;

const toFiniteNumber = (value: unknown) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
};

const roundAllocationValue = (value: number) => Number(value.toFixed(6));

const normalizeAllocationDate = (value: unknown) => {
  const normalized = textValue(value).trim();
  return normalized || "";
};

export const isValidLoadingDate = (value: unknown) => {
  const normalized = normalizeAllocationDate(value);
  if (!normalized) return true;
  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year
    && parsed.getUTCMonth() === month - 1
    && parsed.getUTCDate() === day;
};

export const getLineCtns = (line: Pick<OrderLineLike, "ctns"> | null | undefined) =>
  toFiniteNumber(line?.ctns);

export const getLineTotalPcs = (line: Pick<OrderLineLike, "total_pcs" | "ctns" | "pcs_per_ctn"> | null | undefined) => {
  const explicit = toFiniteNumber(line?.total_pcs);
  if (explicit > 0) return explicit;
  return getLineCtns(line) * toFiniteNumber(line?.pcs_per_ctn);
};

export const getLineAmount = (line: Pick<OrderLineLike, "line_amount"> | null | undefined) =>
  toFiniteNumber(line?.line_amount);

export const getCanonicalLoadingAllocations = (
  line: Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id"> | null | undefined,
  lineIndex = 0,
) => {
  const lineKey = getLineKey(line, lineIndex);
  const hasCanonicalAllocations = Array.isArray(line?.loading_allocations);
  if (hasCanonicalAllocations) {
    return (line?.loading_allocations || []).map((allocation, allocationIndex) => ({
      loading_id: textValue(allocation.loading_id).trim() || `${lineKey}-loading-${allocationIndex + 1}`,
      ctns: textValue(allocation.ctns).trim(),
      loading_date: normalizeAllocationDate(allocation.loading_date),
      note: textValue(allocation.note).trim(),
    }));
  }

  const legacyDate = normalizeAllocationDate(line?.product_loading_date);
  if (!legacyDate) return [];
  return [{
    loading_id: `${lineKey}-legacy-loading`,
    ctns: textValue(line?.ctns).trim(),
    loading_date: legacyDate,
    note: "",
  }];
};

export const getLineAllocatedCtns = (
  line: Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id"> | null | undefined,
  lineIndex = 0,
) =>
  roundAllocationValue(
    getCanonicalLoadingAllocations(line, lineIndex)
      .filter((allocation) => Boolean(normalizeAllocationDate(allocation.loading_date)))
      .reduce((sum, allocation) => sum + toFiniteNumber(allocation.ctns), 0),
  );

export const getLineRemainingCtns = (
  line: Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id"> | null | undefined,
  lineIndex = 0,
) => roundAllocationValue(Math.max(0, getLineCtns(line) - getLineAllocatedCtns(line, lineIndex)));

const getLineAllocationDates = (
  line: Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id"> | null | undefined,
  lineIndex = 0,
) =>
  Array.from(
    new Set(
      getCanonicalLoadingAllocations(line, lineIndex)
        .map((allocation) => normalizeAllocationDate(allocation.loading_date))
        .filter(Boolean),
    ),
  );

export const getLineLoadingDateSummary = (
  line: Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id"> | null | undefined,
  masterLoadingDate?: unknown,
  lineIndex = 0,
) => {
  const dates = getLineAllocationDates(line, lineIndex);
  const needsNotSet = getLineRemainingCtns(line, lineIndex) > 0
    || getCanonicalLoadingAllocations(line, lineIndex).some((allocation) => !normalizeAllocationDate(allocation.loading_date));
  if (dates.length === 0) {
    const fallback = normalizeAllocationDate(masterLoadingDate);
    return fallback || (needsNotSet ? "Not Set" : "");
  }
  const labels = needsNotSet ? [...dates, "Not Set"] : dates;
  return labels.join(", ");
};

export const getLinePrimaryLoadingDate = (
  line: Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id"> | null | undefined,
  masterLoadingDate?: unknown,
  lineIndex = 0,
) => {
  const dates = getLineAllocationDates(line, lineIndex);
  if (dates.length > 0) return dates[0];
  return normalizeAllocationDate(masterLoadingDate);
};

export const buildLineWithLoadingAllocations = <
  TLine extends Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id">
>(
  line: TLine,
  allocations: LoadingAllocationLike[],
  lineIndex = 0,
): TLine => {
  const normalized = allocations.map((allocation, allocationIndex) => ({
    loading_id: textValue(allocation.loading_id).trim() || `${getLineKey(line, lineIndex)}-loading-${allocationIndex + 1}`,
    ctns: textValue(allocation.ctns).trim(),
    loading_date: normalizeAllocationDate(allocation.loading_date),
    note: textValue(allocation.note).trim(),
  }));
  const lineCtns = getLineCtns(line);
  const allocationCtns = normalized.reduce((sum, allocation) => sum + toFiniteNumber(allocation.ctns), 0);
  const uniqueDates = Array.from(new Set(normalized.map((allocation) => allocation.loading_date).filter(Boolean)));
  const legacyProductLoadingDate = normalized.length === 1
    && uniqueDates.length === 1
    && roundAllocationValue(allocationCtns) === roundAllocationValue(lineCtns)
      ? uniqueDates[0]
      : "";

  return {
    ...line,
    loading_allocations: normalized,
    product_loading_date: legacyProductLoadingDate,
  };
};

export const validateLineLoadingAllocations = (
  line: Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id">,
  lineIndex = 0,
) => {
  const allocations = getCanonicalLoadingAllocations(line, lineIndex);
  const lineCtns = getLineCtns(line);
  let total = 0;
  const ids = new Set<string>();
  for (const allocation of allocations) {
    const loadingId = textValue(allocation.loading_id).trim();
    if (!loadingId) return `Line ${lineIndex + 1} has a loading allocation without an ID.`;
    if (ids.has(loadingId)) return `Line ${lineIndex + 1} has duplicate loading allocation IDs.`;
    ids.add(loadingId);
    const allocationCtns = Number(allocation.ctns);
    if (!Number.isFinite(allocationCtns) || allocationCtns <= 0) {
      return `Line ${lineIndex + 1} has a loading allocation with an invalid CTN value.`;
    }
    if (!isValidLoadingDate(allocation.loading_date)) {
      return `Line ${lineIndex + 1} has a loading allocation with an invalid date.`;
    }
    total += allocationCtns;
  }
  if (roundAllocationValue(total) > roundAllocationValue(lineCtns)) {
    return `Line ${lineIndex + 1} loading allocations exceed total CTNs.`;
  }
  return "";
};

export const validateOrderLoadingAllocations = (
  lines: Array<Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id">>,
) => {
  const ids = new Set<string>();
  for (const [lineIndex, line] of lines.entries()) {
    const lineError = validateLineLoadingAllocations(line, lineIndex);
    if (lineError) return lineError;
    for (const allocation of getCanonicalLoadingAllocations(line, lineIndex)) {
      const loadingId = textValue(allocation.loading_id).trim();
      if (ids.has(loadingId)) {
        return `Loading allocation ID ${loadingId} is duplicated within this order.`;
      }
      ids.add(loadingId);
    }
  }
  return "";
};

export const getEffectiveLoadingDate = (
  line: Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id"> | null | undefined,
  masterLoadingDate?: unknown,
) => getLinePrimaryLoadingDate(line, masterLoadingDate);

export const deriveMasterLoadingDate = (
  lines: Array<Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id">>,
  fallback?: unknown,
) => {
  const uniqueDates = Array.from(new Set(lines.flatMap((line, index) => getLineAllocationDates(line, index)).filter(Boolean)));
  if (uniqueDates.length === 1) return uniqueDates[0];
  if (uniqueDates.length === 0) return textValue(fallback).trim();
  return textValue(fallback).trim();
};

export const getAllocatedLinePcs = (
  line: Pick<OrderLineLike, "total_pcs" | "ctns" | "pcs_per_ctn">,
  allocatedCtns: number,
) => {
  const totalCtns = getLineCtns(line);
  if (totalCtns <= 0 || allocatedCtns <= 0) return 0;
  return roundAllocationValue((getLineTotalPcs(line) * allocatedCtns) / totalCtns);
};

export const getAllocatedLineAmount = (
  line: Pick<OrderLineLike, "line_amount" | "ctns">,
  allocatedCtns: number,
) => {
  const totalCtns = getLineCtns(line);
  if (totalCtns <= 0 || allocatedCtns <= 0) return 0;
  return roundAllocationValue((getLineAmount(line) * allocatedCtns) / totalCtns);
};

export type LoadingAllocationSlice = {
  loading_id: string;
  loading_date: string;
  ctns: number;
  note: string;
  isRemaining: boolean;
};

export const getLineAllocationSlices = (
  line: Pick<OrderLineLike, "loading_allocations" | "product_loading_date" | "ctns" | "line_id"> | null | undefined,
  lineIndex = 0,
): LoadingAllocationSlice[] => {
  const allocations = getCanonicalLoadingAllocations(line, lineIndex).map((allocation) => ({
    loading_id: textValue(allocation.loading_id).trim(),
    loading_date: normalizeAllocationDate(allocation.loading_date),
    ctns: toFiniteNumber(allocation.ctns),
    note: textValue(allocation.note).trim(),
    isRemaining: false,
  })).filter((allocation) => allocation.ctns > 0 && Boolean(allocation.loading_date));
  const remaining = getLineRemainingCtns(line, lineIndex);
  if (remaining > 0) {
    allocations.push({
      loading_id: `${getLineKey(line, lineIndex)}-remaining`,
      loading_date: "",
      ctns: remaining,
      note: "",
      isRemaining: true,
    });
  }
  return allocations;
};

export const getLineDetailsText = (line: Pick<OrderLineLike, "detail1" | "detail2" | "detail3">) =>
  [line.detail1, line.detail2, line.detail3].map((part) => textValue(part).trim()).filter(Boolean).join(" | ") || "-";

export const getOrderMarkaLabel = (order: Pick<OrderLike, "order_products_json">) =>
  Array.from(
    new Set((order.order_products_json || []).map((line) => textValue(line.marka).trim()).filter(Boolean)),
  ).join(", ") || "-";

export const getOrderCustomerLabel = (order: Pick<OrderLike, "order_products_json">) =>
  Array.from(
    new Set((order.order_products_json || []).map((line) => textValue(line.customer_name || line.customer_id).trim()).filter(Boolean)),
  ).join(", ") || "-";

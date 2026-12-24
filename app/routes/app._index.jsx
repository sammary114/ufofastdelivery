import { useState, useEffect, useMemo } from "react";
import {
  useLoaderData,
  useActionData,
  useSubmit,
  useNavigation,
} from "react-router";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  TextField,
  Select,
  Checkbox,
  Button,
  Banner,
  Box,
  Divider,
  Badge,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";

const COUNTRY_CATALOG = [
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "SE", name: "Sweden" },
  { code: "NO", name: "Norway" },
  { code: "DK", name: "Denmark" },
  { code: "IE", name: "Ireland" },
  { code: "CH", name: "Switzerland" },
  { code: "AT", name: "Austria" },
  { code: "PL", name: "Poland" },
  { code: "PT", name: "Portugal" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "SG", name: "Singapore" },
  { code: "NZ", name: "New Zealand" },
  { code: "MX", name: "Mexico" },
  { code: "BR", name: "Brazil" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "IN", name: "India" },
  { code: "HK", name: "Hong Kong" },
  { code: "TW", name: "Taiwan" },
];

const COUNTRY_MAP = Object.fromEntries(
  COUNTRY_CATALOG.map((c) => [c.code, c.name])
);

const DEFAULT_SETTINGS = {
  active: true,
  handlingDays: 1,
  transitMin: 5,
  transitMax: 8,
  cutoffEnabled: true,
  cutoffHour: 14,
  skipHandlingWeekends: true,
  skipTransitWeekends: true,
  holidays: ["2026-12-25", "2027-01-01"],
  countryRules: [
    { code: "US", name: "United States", min: 5, max: 8, method: "Standard Tracked" },
    { code: "GB", name: "United Kingdom", min: 6, max: 9, method: "Priority Air" },
    { code: "CA", name: "Canada", min: 6, max: 10, method: "Standard Tracked" },
    { code: "AU", name: "Australia", min: 7, max: 12, method: "International Express" },
    { code: "DE", name: "Germany", min: 6, max: 10, method: "EU Tracked" },
  ],
  showCountrySelector: true,
  showDispatchLine: true,
  showInCartDrawer: true,
  hideWhenSoldOut: false,
  dateFormat: "short",
  iconStyle: "truck",
  headlineTemplate: "Order today, get it {start} – {end}",
  subtextTemplate: "Ships by {dispatch} · Delivering to {country}",
  cartHeadlineTemplate: "Estimated order delivery: {start} – {end}",
  bgColor: "#f8fafc",
  borderColor: "#e2e8f0",
  textColor: "#0f172a",
  accentColor: "#0f766e",
  borderRadius: "10",
  productOverrides: {},
  tagRules: [],
  storeTimezone: "UTC",
};

const COLOR_PRESETS = [
  {
    name: "Clean Slate",
    bgColor: "#f8fafc",
    borderColor: "#e2e8f0",
    textColor: "#0f172a",
    accentColor: "#0f766e",
  },
  {
    name: "Trust Emerald",
    bgColor: "#ecfdf5",
    borderColor: "#a7f3d0",
    textColor: "#064e3b",
    accentColor: "#047857",
  },
  {
    name: "Warm Amber",
    bgColor: "#fffbeb",
    borderColor: "#fde68a",
    textColor: "#78350f",
    accentColor: "#b45309",
  },
  {
    name: "Dark Modern",
    bgColor: "#111827",
    borderColor: "#374151",
    textColor: "#f9fafb",
    accentColor: "#34d399",
  },
];

const LANGUAGE_PRESETS = [
  {
    label: "English",
    dateFormat: "short",
    headlineTemplate: "Order today, get it {start} – {end}",
    subtextTemplate: "Ships by {dispatch} · Delivering to {country}",
    cartHeadlineTemplate: "Estimated order delivery: {start} – {end}",
  },
  {
    label: "中文",
    dateFormat: "zh",
    headlineTemplate: "今天下单，预计 {start} – {end} 送达",
    subtextTemplate: "预计 {dispatch} 发出 · 配送至 {country}",
    cartHeadlineTemplate: "预计订单送达：{start} – {end}",
  },
  {
    label: "Español",
    dateFormat: "short",
    headlineTemplate: "Pide hoy y recíbelo del {start} al {end}",
    subtextTemplate: "Envío estimado el {dispatch} · Destino: {country}",
    cartHeadlineTemplate: "Entrega estimada del pedido: {start} – {end}",
  },
  {
    label: "Français",
    dateFormat: "short",
    headlineTemplate: "Commandez aujourd'hui, livraison du {start} au {end}",
    subtextTemplate: "Expédition le {dispatch} · Livraison : {country}",
    cartHeadlineTemplate: "Livraison estimée : {start} – {end}",
  },
  {
    label: "Deutsch",
    dateFormat: "short",
    headlineTemplate: "Heute bestellen, Lieferung {start} – {end}",
    subtextTemplate: "Versand bis {dispatch} · Ziel: {country}",
    cartHeadlineTemplate: "Voraussichtliche Lieferung: {start} – {end}",
  },
];

const COLOR_FIELDS = [
  { key: "bgColor", label: "Background" },
  { key: "borderColor", label: "Border" },
  { key: "textColor", label: "Text" },
  { key: "accentColor", label: "Highlight & Icon" },
];

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function clampInt(val, min, max, fallback) {
  const n = parseInt(val, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function sanitizeHex(val, fallback) {
  const s = String(val || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toLowerCase() : fallback;
}

function sanitizeText(val, maxLen, fallback) {
  if (typeof val !== "string") return fallback;
  const cleaned = val.replace(/[\r\n\t]+/g, " ").trim().slice(0, maxLen);
  return cleaned;
}

function sanitizeSettings(raw, storeTimezone) {
  const input = raw && typeof raw === "object" ? raw : {};
  const handlingDays = clampInt(input.handlingDays, 0, 90, 1);
  const transitMin = clampInt(input.transitMin, 0, 120, 5);
  const transitMax = clampInt(input.transitMax, transitMin, 180, Math.max(transitMin, 8));
  const cutoffHour = clampInt(input.cutoffHour, 0, 23, 14);

  const holidaySet = new Set();
  if (Array.isArray(input.holidays)) {
    for (const h of input.holidays) {
      const s = String(h || "").trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
        holidaySet.add(s);
      }
      if (holidaySet.size >= 60) break;
    }
  }

  const countryRules = [];
  const seenCountries = new Set();
  if (Array.isArray(input.countryRules)) {
    for (const r of input.countryRules) {
      if (!r || typeof r !== "object") continue;
      const code = String(r.code || "").trim().toUpperCase();
      if (!/^[A-Z]{2}$/.test(code) || seenCountries.has(code)) continue;
      seenCountries.add(code);
      const min = clampInt(r.min, 0, 120, transitMin);
      const max = clampInt(r.max, min, 180, Math.max(min, transitMax));
      countryRules.push({
        code,
        name: sanitizeText(r.name, 50, COUNTRY_MAP[code] || code) || COUNTRY_MAP[code] || code,
        min,
        max,
        method: sanitizeText(r.method, 40, ""),
      });
      if (countryRules.length >= 40) break;
    }
  }

  const productOverrides = {};
  if (input.productOverrides && typeof input.productOverrides === "object") {
    let count = 0;
    for (const [pid, days] of Object.entries(input.productOverrides)) {
      if (!/^\d+$/.test(String(pid))) continue;
      productOverrides[String(pid)] = clampInt(days, 0, 90, handlingDays);
      count += 1;
      if (count >= 50) break;
    }
  }

  const tagRules = [];
  const seenTags = new Set();
  if (Array.isArray(input.tagRules)) {
    for (const tr of input.tagRules) {
      if (!tr || typeof tr !== "object") continue;
      const tag = sanitizeText(tr.tag, 40, "").toLowerCase();
      if (!tag || seenTags.has(tag)) continue;
      seenTags.add(tag);
      tagRules.push({
        tag,
        days: clampInt(tr.days, 0, 90, handlingDays),
      });
      if (tagRules.length >= 30) break;
    }
  }

  const allowedFormats = new Set(["short", "weekday", "long", "numeric", "zh", "iso"]);
  const allowedIcons = new Set(["truck", "package", "calendar", "none"]);

  return {
    active: input.active !== false,
    handlingDays,
    transitMin,
    transitMax,
    cutoffEnabled: input.cutoffEnabled !== false,
    cutoffHour,
    skipHandlingWeekends: input.skipHandlingWeekends !== false,
    skipTransitWeekends: input.skipTransitWeekends !== false,
    holidays: Array.from(holidaySet).sort(),
    countryRules,
    showCountrySelector: input.showCountrySelector !== false,
    showDispatchLine: input.showDispatchLine !== false,
    showInCartDrawer: input.showInCartDrawer !== false,
    hideWhenSoldOut: Boolean(input.hideWhenSoldOut),
    dateFormat: allowedFormats.has(input.dateFormat) ? input.dateFormat : "short",
    iconStyle: allowedIcons.has(input.iconStyle) ? input.iconStyle : "truck",
    headlineTemplate: sanitizeText(
      input.headlineTemplate,
      140,
      DEFAULT_SETTINGS.headlineTemplate
    ) || DEFAULT_SETTINGS.headlineTemplate,
    subtextTemplate: sanitizeText(input.subtextTemplate, 140, ""),
    cartHeadlineTemplate: sanitizeText(
      input.cartHeadlineTemplate,
      140,
      DEFAULT_SETTINGS.cartHeadlineTemplate
    ) || DEFAULT_SETTINGS.cartHeadlineTemplate,
    bgColor: sanitizeHex(input.bgColor, DEFAULT_SETTINGS.bgColor),
    borderColor: sanitizeHex(input.borderColor, DEFAULT_SETTINGS.borderColor),
    textColor: sanitizeHex(input.textColor, DEFAULT_SETTINGS.textColor),
    accentColor: sanitizeHex(input.accentColor, DEFAULT_SETTINGS.accentColor),
    borderRadius: String(clampInt(input.borderRadius, 0, 24, 10)),
    productOverrides,
    tagRules,
    storeTimezone: sanitizeText(storeTimezone || input.storeTimezone, 60, "UTC") || "UTC",
  };
}

function pad2(n) {
  return n < 10 ? `0${n}` : String(n);
}

function toYmd(utcDate) {
  return `${utcDate.getUTCFullYear()}-${pad2(utcDate.getUTCMonth() + 1)}-${pad2(utcDate.getUTCDate())}`;
}

function nextUtcDay(utcDate) {
  return new Date(Date.UTC(utcDate.getUTCFullYear(), utcDate.getUTCMonth(), utcDate.getUTCDate() + 1));
}

function formatPreviewDate(utcDate, fmt) {
  const m = utcDate.getUTCMonth();
  const d = utcDate.getUTCDate();
  const y = utcDate.getUTCFullYear();
  const w = utcDate.getUTCDay();
  if (fmt === "long") return `${MONTHS_LONG[m]} ${d}`;
  if (fmt === "weekday") return `${WEEKDAYS_SHORT[w]}, ${MONTHS_SHORT[m]} ${d}`;
  if (fmt === "numeric") return `${m + 1}/${d}`;
  if (fmt === "zh") return `${m + 1}月${d}日`;
  if (fmt === "iso") return `${y}-${pad2(m + 1)}-${pad2(d)}`;
  return `${MONTHS_SHORT[m]} ${d}`;
}

function getTodayInTimezone(timeZone) {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const map = {};
    for (const p of parts) map[p.type] = p.value;
    const y = parseInt(map.year, 10);
    const m = parseInt(map.month, 10);
    const d = parseInt(map.day, 10);
    if (!Number.isNaN(y) && !Number.isNaN(m) && !Number.isNaN(d)) {
      return new Date(Date.UTC(y, m - 1, d));
    }
  } catch {
    // fallback below
  }
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function computePreviewEta({ settings, countryCode, simulateAfterCutoff, handlingDays }) {
  const holidaySet = new Set(Array.isArray(settings.holidays) ? settings.holidays : []);
  const skipH = settings.skipHandlingWeekends !== false;
  const skipT = settings.skipTransitWeekends !== false;

  const isNonWorking = (dt, skipWeekends) => {
    if (skipWeekends) {
      const day = dt.getUTCDay();
      if (day === 0 || day === 6) return true;
    }
    return holidaySet.has(toYmd(dt));
  };

  const moveToWorking = (dt, skipWeekends) => {
    let cursor = new Date(dt.getTime());
    for (let i = 0; i < 400; i++) {
      if (!isNonWorking(cursor, skipWeekends)) return cursor;
      cursor = nextUtcDay(cursor);
    }
    return cursor;
  };

  const addWorking = (dt, days, skipWeekends) => {
    let cursor = new Date(dt.getTime());
    let left = Math.max(0, days);
    let guard = 0;
    while (left > 0 && guard < 400) {
      cursor = nextUtcDay(cursor);
      if (!isNonWorking(cursor, skipWeekends)) {
        left -= 1;
      }
      guard += 1;
    }
    return cursor;
  };

  const today = getTodayInTimezone(settings.storeTimezone);
  let anchor = today;
  if (isNonWorking(anchor, skipH)) {
    anchor = moveToWorking(anchor, skipH);
  } else if (settings.cutoffEnabled && simulateAfterCutoff) {
    anchor = moveToWorking(nextUtcDay(anchor), skipH);
  }

  const dispatchDate = addWorking(anchor, handlingDays, skipH);

  let tMin = clampInt(settings.transitMin, 0, 120, 5);
  let tMax = clampInt(settings.transitMax, tMin, 180, tMin);
  let method = "";
  let countryName = "your destination";

  if (countryCode === "__DEFAULT__") {
    countryName = "Rest of World";
  } else {
    const matched = (settings.countryRules || []).find((r) => r.code === countryCode);
    if (matched) {
      tMin = matched.min;
      tMax = matched.max;
      method = matched.method || "";
      countryName = matched.name || COUNTRY_MAP[countryCode] || countryCode;
    } else {
      countryName = COUNTRY_MAP[countryCode] || countryCode;
    }
  }

  const startDate = addWorking(dispatchDate, tMin, skipT);
  const endDate = addWorking(dispatchDate, tMax, skipT);

  const fmt = settings.dateFormat || "short";
  const sameDay = toYmd(startDate) === toYmd(endDate);
  const tokens = {
    start: formatPreviewDate(startDate, fmt),
    end: formatPreviewDate(endDate, fmt),
    dispatch: formatPreviewDate(dispatchDate, fmt),
    country: countryName,
    method,
  };

  const applyTokens = (tpl) => {
    let str = String(tpl || "");
    if (sameDay) {
      str = str
        .replace(/\{start\}\s*[–—-]\s*\{end\}/g, "{start}")
        .replace(/\{start\}\s+to\s+\{end\}/gi, "{start}");
    }
    return str
      .replace(/\{start\}/g, tokens.start)
      .replace(/\{end\}/g, tokens.end)
      .replace(/\{dispatch\}/g, tokens.dispatch)
      .replace(/\{country\}/g, tokens.country)
      .replace(/\{method\}/g, tokens.method);
  };

  return {
    todayText: formatPreviewDate(today, fmt),
    dispatchText: tokens.dispatch,
    headline: applyTokens(settings.headlineTemplate),
    subtext: settings.subtextTemplate ? applyTokens(settings.subtextTemplate) : "",
    cartHeadline: applyTokens(settings.cartHeadlineTemplate),
    countryName,
    method,
    tMin,
    tMax,
  };
}

function renderIconSvg(style, color) {
  if (style === "none") return null;
  if (style === "package") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
        <path d="M16.5 9.4 7.55 4.24" />
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.29 7 12 12 20.71 7" />
        <line x1="12" y1="22" x2="12" y2="12" />
      </svg>
    );
  }
  if (style === "calendar") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
      <rect x="1" y="3" width="15" height="13" rx="1" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);

  let shopName = session.shop;
  let storeTimezone = "UTC";
  let primaryHost = session.shop;
  let hasSavedSettings = false;
  let savedSettings = { ...DEFAULT_SETTINGS };
  let products = [];
  let loadError = null;

  try {
    const response = await admin.graphql(`
      #graphql
      query GetDeliveryEtaShopData {
        shop {
          name
          ianaTimezone
          timezoneOffset
          primaryDomain {
            host
          }
        }
        currentAppInstallation {
          id
          metafield(namespace: "delivery_eta", key: "settings") {
            value
          }
        }
      }
    `);

    const result = await response.json();
    if (Array.isArray(result?.errors) && result.errors.length > 0) {
      loadError = result.errors[0].message;
    }

    const shopData = result?.data?.shop;
    if (shopData) {
      shopName = shopData.name || session.shop;
      storeTimezone = shopData.ianaTimezone || "UTC";
      primaryHost = shopData.primaryDomain?.host || session.shop;
    }

    const rawValue = result?.data?.currentAppInstallation?.metafield?.value;
    if (rawValue) {
      const parsed = JSON.parse(rawValue);
      savedSettings = sanitizeSettings(
        { ...DEFAULT_SETTINGS, ...parsed },
        storeTimezone
      );
      hasSavedSettings = true;
    } else {
      savedSettings = sanitizeSettings(DEFAULT_SETTINGS, storeTimezone);
    }
  } catch (error) {
    console.error("Failed to load delivery ETA settings:", error);
    loadError = "Unable to load saved settings. Showing default configuration.";
  }

  try {
    const prodRes = await admin.graphql(`
      #graphql
      query GetStoreProductsForEta {
        products(first: 50, sortKey: UPDATED_AT, reverse: true) {
          edges {
            node {
              id
              legacyResourceId
              title
              handle
              status
              tags
            }
          }
        }
      }
    `);
    const prodJson = await prodRes.json();
    const edges = prodJson?.data?.products?.edges || [];
    products = edges
      .map((edge) => edge.node)
      .filter((p) => p && p.status === "ACTIVE")
      .map((p) => ({
        id: String(p.legacyResourceId || ""),
        title: p.title,
        handle: p.handle,
        tags: Array.isArray(p.tags) ? p.tags : [],
      }))
      .filter((p) => p.id);
  } catch (error) {
    console.warn("Could not load catalog products:", error);
  }

  return {
    shop: session.shop,
    shopName,
    storeTimezone,
    primaryHost,
    hasSavedSettings,
    settings: savedSettings,
    products,
    loadError,
  };
};

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  try {
    const formData = await request.formData();
    const rawSettings = formData.get("settings");
    if (!rawSettings || typeof rawSettings !== "string") {
      return { ok: false, error: "Missing settings payload." };
    }

    const parsed = JSON.parse(rawSettings);

    const installRes = await admin.graphql(`
      #graphql
      query GetAppInstallationIdForEta {
        shop {
          ianaTimezone
        }
        currentAppInstallation {
          id
        }
      }
    `);

    const installData = await installRes.json();
    if (Array.isArray(installData?.errors) && installData.errors.length > 0) {
      return { ok: false, error: installData.errors[0].message };
    }

    const ownerId = installData?.data?.currentAppInstallation?.id;
    const storeTimezone = installData?.data?.shop?.ianaTimezone || parsed.storeTimezone || "UTC";
    if (!ownerId) {
      return { ok: false, error: "Unable to resolve app installation ID." };
    }

    const sanitized = sanitizeSettings(parsed, storeTimezone);

    const mutationRes = await admin.graphql(
      `
      #graphql
      mutation SaveDeliveryEtaSettings($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
            namespace
            key
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
      {
        variables: {
          metafields: [
            {
              ownerId,
              namespace: "delivery_eta",
              key: "settings",
              type: "json",
              value: JSON.stringify(sanitized),
            },
          ],
        },
      }
    );

    const mutationData = await mutationRes.json();
    if (Array.isArray(mutationData?.errors) && mutationData.errors.length > 0) {
      return { ok: false, error: mutationData.errors[0].message };
    }

    const userErrors = mutationData?.data?.metafieldsSet?.userErrors || [];
    if (userErrors.length > 0) {
      return { ok: false, error: userErrors[0].message };
    }

    return { ok: true, settings: sanitized };
  } catch (error) {
    console.error("Failed to save delivery ETA settings:", error);
    return {
      ok: false,
      error: "Failed to save delivery settings. Please try again.",
    };
  }
};

export default function DeliveryEtaAdmin() {
  const {
    shop,
    storeTimezone,
    primaryHost,
    hasSavedSettings,
    settings,
    products,
    loadError,
  } = useLoaderData();
  const actionData = useActionData();
  const submit = useSubmit();
  const navigation = useNavigation();

  const isSaving = navigation.state === "submitting";
  const [form, setForm] = useState(settings);
  const [isSaved, setIsSaved] = useState(hasSavedSettings);
  const [showBanner, setShowBanner] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [previewCountry, setPreviewCountry] = useState(
    settings.countryRules?.[0]?.code || "__DEFAULT__"
  );
  const [previewCutoff, setPreviewCutoff] = useState("before");
  const [previewProductId, setPreviewProductId] = useState(
    products?.[0]?.id || ""
  );

  const [newHoliday, setNewHoliday] = useState("");
  const [newCountryCode, setNewCountryCode] = useState("FR");
  const [newCountryMin, setNewCountryMin] = useState("6");
  const [newCountryMax, setNewCountryMax] = useState("10");
  const [newCountryMethod, setNewCountryMethod] = useState("EU Tracked");

  const [overrideProductId, setOverrideProductId] = useState(
    products?.[0]?.id || ""
  );
  const [overrideProductDays, setOverrideProductDays] = useState("3");
  const [newTagName, setNewTagName] = useState("");
  const [newTagDays, setNewTagDays] = useState("5");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (actionData) {
      setShowBanner(true);
      if (actionData.ok) {
        setIsSaved(true);
        if (actionData.settings) {
          setForm(actionData.settings);
        }
        if (typeof window !== "undefined") {
          window.shopify?.toast?.show?.("Delivery estimate settings saved");
        }
      } else if (actionData.error) {
        if (typeof window !== "undefined") {
          window.shopify?.toast?.show?.(actionData.error, { isError: true });
        }
      }
    }
  }, [actionData]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    setShowBanner(false);
    submit({ settings: JSON.stringify(form) }, { method: "post" });
  };

  const themeEditorProductUrl = `https://${shop}/admin/themes/current/editor?template=product`;
  const themeEditorCartUrl = `https://${shop}/admin/themes/current/editor?template=cart`;
  const sampleProduct = products.find((p) => p.id === previewProductId) || products[0];
  const sampleProductUrl = sampleProduct
    ? `https://${primaryHost}/products/${sampleProduct.handle}`
    : `https://${primaryHost}`;

  const effectivePreviewHandling = useMemo(() => {
    const base = clampInt(form.handlingDays, 0, 90, 1);
    if (!sampleProduct) return base;
    if (form.productOverrides?.[sampleProduct.id] !== undefined) {
      return clampInt(form.productOverrides[sampleProduct.id], 0, 90, base);
    }
    const lowerTags = new Set((sampleProduct.tags || []).map((t) => String(t).toLowerCase().trim()));
    let matched = null;
    for (const r of form.tagRules || []) {
      if (r.tag && lowerTags.has(r.tag.toLowerCase().trim())) {
        if (matched === null || r.days > matched) matched = r.days;
      }
    }
    return matched !== null ? matched : base;
  }, [form.handlingDays, form.productOverrides, form.tagRules, sampleProduct]);

  const previewResult = useMemo(() => {
    if (!mounted) return null;
    return computePreviewEta({
      settings: form,
      countryCode: previewCountry,
      simulateAfterCutoff: previewCutoff === "after",
      handlingDays: effectivePreviewHandling,
    });
  }, [mounted, form, previewCountry, previewCutoff, effectivePreviewHandling]);

  const addHoliday = () => {
    const cleaned = newHoliday.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return;
    if (form.holidays.includes(cleaned)) {
      setNewHoliday("");
      return;
    }
    updateField("holidays", [...form.holidays, cleaned].sort());
    setNewHoliday("");
  };

  const addPresetHolidays = () => {
    const merged = Array.from(
      new Set([
        ...form.holidays,
        "2026-12-25",
        "2026-12-26",
        "2027-01-01",
        "2027-02-17",
      ])
    ).sort();
    updateField("holidays", merged);
  };

  const removeHoliday = (dateStr) => {
    updateField(
      "holidays",
      form.holidays.filter((d) => d !== dateStr)
    );
  };

  const addCountryRule = () => {
    const code = newCountryCode.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) return;
    const min = clampInt(newCountryMin, 0, 120, 5);
    const max = clampInt(newCountryMax, min, 180, Math.max(min, 8));
    const nextRule = {
      code,
      name: COUNTRY_MAP[code] || code,
      min,
      max,
      method: newCountryMethod.trim().slice(0, 40),
    };
    const filtered = (form.countryRules || []).filter((r) => r.code !== code);
    updateField("countryRules", [...filtered, nextRule]);
  };

  const updateCountryRule = (code, field, val) => {
    const updated = (form.countryRules || []).map((r) => {
      if (r.code !== code) return r;
      if (field === "min") {
        const min = clampInt(val, 0, 120, 0);
        return { ...r, min, max: Math.max(min, r.max) };
      }
      if (field === "max") {
        const max = clampInt(val, r.min, 180, r.min);
        return { ...r, max };
      }
      return { ...r, [field]: val };
    });
    updateField("countryRules", updated);
  };

  const removeCountryRule = (code) => {
    updateField(
      "countryRules",
      (form.countryRules || []).filter((r) => r.code !== code)
    );
  };

  const addProductOverride = () => {
    if (!overrideProductId) return;
    const days = clampInt(overrideProductDays, 0, 90, 1);
    updateField("productOverrides", {
      ...(form.productOverrides || {}),
      [overrideProductId]: days,
    });
  };

  const removeProductOverride = (pid) => {
    const copy = { ...(form.productOverrides || {}) };
    delete copy[pid];
    updateField("productOverrides", copy);
  };

  const addTagRule = () => {
    const tag = newTagName.trim().toLowerCase();
    if (!tag) return;
    const days = clampInt(newTagDays, 0, 90, 1);
    const filtered = (form.tagRules || []).filter((r) => r.tag !== tag);
    updateField("tagRules", [...filtered, { tag, days }]);
    setNewTagName("");
  };

  const removeTagRule = (tag) => {
    updateField(
      "tagRules",
      (form.tagRules || []).filter((r) => r.tag !== tag)
    );
  };

  const applyColorPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      bgColor: preset.bgColor,
      borderColor: preset.borderColor,
      textColor: preset.textColor,
      accentColor: preset.accentColor,
    }));
  };

  const applyLanguagePreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      dateFormat: preset.dateFormat,
      headlineTemplate: preset.headlineTemplate,
      subtextTemplate: preset.subtextTemplate,
      cartHeadlineTemplate: preset.cartHeadlineTemplate,
    }));
  };

  const cutoffOptions = Array.from({ length: 24 }, (_, h) => {
    const ampm = h === 0 ? "12:00 AM" : h < 12 ? `${h}:00 AM` : h === 12 ? "12:00 PM" : `${h - 12}:00 PM`;
    return { label: `${pad2(h)}:00 (${ampm})`, value: String(h) };
  });

  const previewCountryOptions = [
    ...(form.countryRules || []).map((r) => ({
      label: `${r.name} (${r.code})`,
      value: r.code,
    })),
    { label: "Rest of World (Default)", value: "__DEFAULT__" },
  ];

  const productOptions = products.map((p) => ({
    label: p.title,
    value: p.id,
  }));

  const availableCountryOptions = COUNTRY_CATALOG.map((c) => ({
    label: `${c.name} (${c.code})`,
    value: c.code,
  }));

  const productTitleById = Object.fromEntries(
    products.map((p) => [p.id, p.title])
  );

  return (
    <Page
      title="Est. Delivery Date & Window"
      subtitle="Show real business-day shipping & delivery dates on product pages and cart drawers"
      primaryAction={{
        content: isSaving ? "Saving..." : "Save settings",
        onAction: handleSave,
        loading: isSaving,
      }}
      secondaryActions={[
        {
          content: "Add Block in Theme Editor",
          url: themeEditorProductUrl,
          external: true,
        },
        {
          content: sampleProduct ? "View Product Page" : "View Storefront",
          url: sampleProductUrl,
          external: true,
        },
      ]}
    >
      <BlockStack gap="500">
        {loadError && (
          <Banner title="Notice" tone="warning">
            <p>{loadError}</p>
          </Banner>
        )}

        {showBanner && actionData?.ok && (
          <Banner
            title="Delivery estimate settings saved"
            tone="success"
            onDismiss={() => setShowBanner(false)}
          >
            <p>
              Your storefront block now uses the updated handling, transit, holiday, and country rules. Open{" "}
              <a href={themeEditorProductUrl} target="_blank" rel="noreferrer">
                Theme Editor (Product template)
              </a>{" "}
              to add or preview the <strong>Est. Delivery Window</strong> block.
            </p>
          </Banner>
        )}

        {showBanner && actionData?.ok === false && (
          <Banner
            title="Could not save settings"
            tone="critical"
            onDismiss={() => setShowBanner(false)}
          >
            <p>{actionData.error}</p>
          </Banner>
        )}

        {/* Quick Setup Guide */}
        <Card>
          <BlockStack gap="300">
            <InlineStack align="space-between" blockAlign="center" wrap>
              <InlineStack gap="200" blockAlign="center">
                <Text as="h2" variant="headingMd">
                  Quick 1-Minute Setup
                </Text>
                <Badge tone={isSaved ? "success" : "attention"}>
                  {isSaved ? "Saved to Store" : "Default Config (Click Save)"}
                </Badge>
                <Badge tone={form.active ? "success" : "subdued"}>
                  {form.active ? "Widget Active" : "Paused"}
                </Badge>
              </InlineStack>
              <Text as="span" variant="bodySm" tone="subdued">
                Store timezone: {storeTimezone}
              </Text>
            </InlineStack>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "12px",
              }}
            >
              <Box padding="300" background="bg-surface-secondary" borderRadius="200">
                <BlockStack gap="100">
                  <Text as="p" variant="headingSm">
                    1. Enter Handling &amp; Transit Days
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Set your processing days and min–max shipping days below, then click Save settings.
                  </Text>
                </BlockStack>
              </Box>
              <Box padding="300" background="bg-surface-secondary" borderRadius="200">
                <BlockStack gap="100">
                  <Text as="p" variant="headingSm">
                    2. Drag App Block in Theme Editor
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Click &ldquo;Add Block in Theme Editor&rdquo; &rarr; Add block &rarr; Apps &rarr;{" "}
                    <strong>Est. Delivery Window</strong> &rarr; Save.
                  </Text>
                </BlockStack>
              </Box>
              <Box padding="300" background="bg-surface-secondary" borderRadius="200">
                <BlockStack gap="100">
                  <Text as="p" variant="headingSm">
                    3. Refresh Product &amp; Cart Drawer
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Dates automatically adjust for cutoff hours, weekends, holidays, and destination country.
                  </Text>
                </BlockStack>
              </Box>
            </div>
          </BlockStack>
        </Card>

        {/* Live Storefront Preview */}
        <Card>
          <BlockStack gap="400">
            <InlineStack align="space-between" blockAlign="center" wrap>
              <Text as="h2" variant="headingMd">
                Live Storefront Preview
              </Text>
              <InlineStack gap="200" wrap>
                <div style={{ minWidth: "180px" }}>
                  <Select
                    label="Simulate destination"
                    labelHidden
                    options={previewCountryOptions}
                    value={previewCountry}
                    onChange={setPreviewCountry}
                  />
                </div>
                <div style={{ minWidth: "160px" }}>
                  <Select
                    label="Simulate order time"
                    labelHidden
                    options={[
                      { label: "Before daily cutoff", value: "before" },
                      { label: "After daily cutoff", value: "after" },
                    ]}
                    value={previewCutoff}
                    onChange={setPreviewCutoff}
                  />
                </div>
                {productOptions.length > 0 && (
                  <div style={{ minWidth: "180px" }}>
                    <Select
                      label="Simulate product"
                      labelHidden
                      options={productOptions}
                      value={previewProductId}
                      onChange={setPreviewProductId}
                    />
                  </div>
                )}
              </InlineStack>
            </InlineStack>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                gap: "16px",
              }}
            >
              {/* Product Page Preview */}
              <Box padding="400" borderWidth="025" borderColor="border" borderRadius="200">
                <BlockStack gap="200">
                  <Text as="p" variant="bodySm" tone="subdued">
                    Product Page App Block
                  </Text>
                  <div
                    style={{
                      backgroundColor: form.bgColor,
                      border: `1px solid ${form.borderColor}`,
                      color: form.textColor,
                      borderRadius: `${form.borderRadius}px`,
                      padding: "13px 15px",
                      opacity: form.active ? 1 : 0.45,
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "11px",
                    }}
                  >
                    {form.iconStyle !== "none" && (
                      <div
                        style={{
                          width: "34px",
                          height: "34px",
                          borderRadius: "8px",
                          backgroundColor: `${form.accentColor}1f`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {renderIconSvg(form.iconStyle, form.accentColor)}
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "14px", fontWeight: 600 }}>
                        {previewResult ? previewResult.headline : "Calculating delivery window..."}
                      </div>
                      {(form.showDispatchLine || previewResult?.method) && (
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "8px",
                            alignItems: "center",
                            marginTop: "4px",
                          }}
                        >
                          {form.showDispatchLine && previewResult?.subtext && (
                            <span style={{ fontSize: "12.5px", opacity: 0.78 }}>
                              {previewResult.subtext}
                            </span>
                          )}
                          {previewResult?.method && (
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: 600,
                                padding: "2px 8px",
                                borderRadius: "999px",
                                color: form.accentColor,
                                backgroundColor: `${form.accentColor}1a`,
                              }}
                            >
                              {previewResult.method}
                            </span>
                          )}
                        </div>
                      )}
                      {form.showCountrySelector && (
                        <div
                          style={{
                            marginTop: "8px",
                            paddingTop: "8px",
                            borderTop: `1px solid ${form.borderColor}`,
                            fontSize: "12px",
                            opacity: 0.85,
                          }}
                        >
                          Deliver to: <strong>{previewResult?.countryName || "United States"}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                </BlockStack>
              </Box>

              {/* Cart Drawer Preview */}
              <Box padding="400" borderWidth="025" borderColor="border" borderRadius="200">
                <BlockStack gap="200">
                  <InlineStack align="space-between">
                    <Text as="p" variant="bodySm" tone="subdued">
                      Cart Drawer Auto-Banner
                    </Text>
                    <Badge tone={form.showInCartDrawer ? "success" : "subdued"}>
                      {form.showInCartDrawer ? "Enabled" : "Off"}
                    </Badge>
                  </InlineStack>
                  <div
                    style={{
                      backgroundColor: form.bgColor,
                      border: `1px solid ${form.borderColor}`,
                      color: form.textColor,
                      borderRadius: `${form.borderRadius}px`,
                      padding: "10px 12px",
                      opacity: form.active && form.showInCartDrawer ? 1 : 0.45,
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "9px",
                    }}
                  >
                    {form.iconStyle !== "none" && (
                      <div style={{ flexShrink: 0, marginTop: "1px" }}>
                        {renderIconSvg(form.iconStyle, form.accentColor)}
                      </div>
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "12.5px", fontWeight: 600 }}>
                        {previewResult ? previewResult.cartHeadline : "Calculating..."}
                      </div>
                      <div style={{ fontSize: "11.5px", opacity: 0.78, marginTop: "2px" }}>
                        Ships by {previewResult?.dispatchText || "—"} ·{" "}
                        {previewResult?.countryName || "United States"}
                        {previewResult?.method ? ` (${previewResult.method})` : ""}
                      </div>
                    </div>
                  </div>
                  {previewResult && (
                    <Text as="p" variant="bodySm" tone="subdued">
                      Calculation: {effectivePreviewHandling} handling day(s) +{" "}
                      {previewResult.tMin}–{previewResult.tMax} transit day(s)
                      {form.skipHandlingWeekends || form.skipTransitWeekends
                        ? " (excluding weekends"
                        : " (calendar days"}
                      {form.holidays.length > 0
                        ? ` & ${form.holidays.length} holiday(s))`
                        : ")"}
                    </Text>
                  )}
                </BlockStack>
              </Box>
            </div>
          </BlockStack>
        </Card>

        <Layout>
          {/* Left Column: Business-Day Engine, Countries & Product Rules */}
          <Layout.Section>
            <BlockStack gap="400">
              {/* Core Schedule Settings */}
              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    1. Handling &amp; Transit Schedule
                  </Text>

                  <Checkbox
                    label="Enable delivery estimator on storefront"
                    checked={form.active}
                    onChange={(val) => updateField("active", val)}
                  />

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                      gap: "12px",
                    }}
                  >
                    <TextField
                      label="Handling / Processing days"
                      type="number"
                      min={0}
                      max={90}
                      value={String(form.handlingDays)}
                      onChange={(val) =>
                        updateField("handlingDays", clampInt(val, 0, 90, 0))
                      }
                      helpText="0 = same-day dispatch"
                      autoComplete="off"
                    />
                    <TextField
                      label="Default transit min (days)"
                      type="number"
                      min={0}
                      max={120}
                      value={String(form.transitMin)}
                      onChange={(val) => {
                        const min = clampInt(val, 0, 120, 0);
                        setForm((prev) => ({
                          ...prev,
                          transitMin: min,
                          transitMax: Math.max(min, prev.transitMax),
                        }));
                      }}
                      helpText="Fastest arrival"
                      autoComplete="off"
                    />
                    <TextField
                      label="Default transit max (days)"
                      type="number"
                      min={form.transitMin}
                      max={180}
                      value={String(form.transitMax)}
                      onChange={(val) =>
                        updateField(
                          "transitMax",
                          clampInt(val, form.transitMin, 180, form.transitMin)
                        )
                      }
                      helpText="Used for Rest of World"
                      autoComplete="off"
                    />
                  </div>

                  <Divider />

                  <BlockStack gap="300">
                    <Checkbox
                      label={`Enable daily order cutoff time (${storeTimezone})`}
                      checked={form.cutoffEnabled}
                      onChange={(val) => updateField("cutoffEnabled", val)}
                      helpText="Orders placed after the cutoff hour begin processing on the next business day."
                    />
                    {form.cutoffEnabled && (
                      <div style={{ maxWidth: "260px" }}>
                        <Select
                          label="Order cutoff hour"
                          options={cutoffOptions}
                          value={String(form.cutoffHour)}
                          onChange={(val) =>
                            updateField("cutoffHour", clampInt(val, 0, 23, 14))
                          }
                        />
                      </div>
                    )}
                  </BlockStack>

                  <Divider />

                  <BlockStack gap="200">
                    <Text as="h3" variant="headingSm">
                      Weekends &amp; Holidays
                    </Text>
                    <Checkbox
                      label="Skip weekends during warehouse handling (Sat & Sun)"
                      checked={form.skipHandlingWeekends}
                      onChange={(val) => updateField("skipHandlingWeekends", val)}
                    />
                    <Checkbox
                      label="Skip weekends during carrier transit (Business days only)"
                      checked={form.skipTransitWeekends}
                      onChange={(val) => updateField("skipTransitWeekends", val)}
                    />
                  </BlockStack>

                  <BlockStack gap="200">
                    <InlineStack align="space-between" blockAlign="center" wrap>
                      <Text as="span" variant="bodyMd">
                        Blackout dates / Public holidays
                      </Text>
                      <InlineStack gap="200">
                        <Button size="slim" onClick={addPresetHolidays}>
                          Add common holidays
                        </Button>
                        {form.holidays.length > 0 && (
                          <Button
                            size="slim"
                            tone="critical"
                            onClick={() => updateField("holidays", [])}
                          >
                            Clear all
                          </Button>
                        )}
                      </InlineStack>
                    </InlineStack>

                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "flex-end",
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ flex: "1 1 180px", maxWidth: "240px" }}>
                        <TextField
                          label="Add holiday date"
                          labelHidden
                          type="date"
                          value={newHoliday}
                          onChange={setNewHoliday}
                          autoComplete="off"
                        />
                      </div>
                      <Button onClick={addHoliday}>Add holiday</Button>
                    </div>

                    {form.holidays.length > 0 ? (
                      <InlineStack gap="200" wrap>
                        {form.holidays.map((dateStr) => (
                          <Button
                            key={dateStr}
                            size="slim"
                            onClick={() => removeHoliday(dateStr)}
                          >
                            {dateStr} &times;
                          </Button>
                        ))}
                      </InlineStack>
                    ) : (
                      <Text as="p" variant="bodySm" tone="subdued">
                        No holiday blackout dates configured.
                      </Text>
                    )}
                  </BlockStack>
                </BlockStack>
              </Card>

              {/* Country / Market Transit Rules */}
              <Card>
                <BlockStack gap="400">
                  <InlineStack align="space-between" blockAlign="center" wrap>
                    <BlockStack gap="100">
                      <Text as="h2" variant="headingMd">
                        2. Country / Market Transit Rules
                      </Text>
                      <Text as="p" variant="bodySm" tone="subdued">
                        Auto-matches Shopify Markets visitor country, with optional storefront selector.
                      </Text>
                    </BlockStack>
                  </InlineStack>

                  <Checkbox
                    label="Show destination country selector inside storefront block"
                    checked={form.showCountrySelector}
                    onChange={(val) => updateField("showCountrySelector", val)}
                  />

                  <Divider />

                  {(form.countryRules || []).length === 0 ? (
                    <Text as="p" variant="bodySm" tone="subdued">
                      No country overrides added. All destinations will use the default transit days ({form.transitMin}–{form.transitMax} days).
                    </Text>
                  ) : (
                    <BlockStack gap="300">
                      {(form.countryRules || []).map((rule) => (
                        <Box
                          key={rule.code}
                          padding="300"
                          borderWidth="025"
                          borderColor="border"
                          borderRadius="200"
                        >
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "10px",
                              alignItems: "flex-end",
                            }}
                          >
                            <div style={{ flex: "1.4 1 140px" }}>
                              <Text as="p" variant="headingSm">
                                {rule.name} ({rule.code})
                              </Text>
                              <Text as="p" variant="bodySm" tone="subdued">
                                ISO: {rule.code}
                              </Text>
                            </div>
                            <div style={{ flex: "0 1 85px" }}>
                              <TextField
                                label="Min days"
                                type="number"
                                min={0}
                                max={120}
                                value={String(rule.min)}
                                onChange={(v) => updateCountryRule(rule.code, "min", v)}
                                autoComplete="off"
                              />
                            </div>
                            <div style={{ flex: "0 1 85px" }}>
                              <TextField
                                label="Max days"
                                type="number"
                                min={rule.min}
                                max={180}
                                value={String(rule.max)}
                                onChange={(v) => updateCountryRule(rule.code, "max", v)}
                                autoComplete="off"
                              />
                            </div>
                            <div style={{ flex: "1.2 1 130px" }}>
                              <TextField
                                label="Method badge"
                                value={rule.method || ""}
                                onChange={(v) => updateCountryRule(rule.code, "method", v)}
                                placeholder="e.g. Air Express"
                                autoComplete="off"
                              />
                            </div>
                            <Button
                              tone="critical"
                              onClick={() => removeCountryRule(rule.code)}
                            >
                              Remove
                            </Button>
                          </div>
                        </Box>
                      ))}
                    </BlockStack>
                  )}

                  <Box padding="300" background="bg-surface-secondary" borderRadius="200">
                    <BlockStack gap="200">
                      <Text as="p" variant="headingSm">
                        Add destination country
                      </Text>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "10px",
                          alignItems: "flex-end",
                        }}
                      >
                        <div style={{ flex: "1.4 1 160px" }}>
                          <Select
                            label="Country"
                            options={availableCountryOptions}
                            value={newCountryCode}
                            onChange={setNewCountryCode}
                          />
                        </div>
                        <div style={{ flex: "0 1 80px" }}>
                          <TextField
                            label="Min"
                            type="number"
                            min={0}
                            max={120}
                            value={newCountryMin}
                            onChange={setNewCountryMin}
                            autoComplete="off"
                          />
                        </div>
                        <div style={{ flex: "0 1 80px" }}>
                          <TextField
                            label="Max"
                            type="number"
                            min={0}
                            max={180}
                            value={newCountryMax}
                            onChange={setNewCountryMax}
                            autoComplete="off"
                          />
                        </div>
                        <div style={{ flex: "1.2 1 130px" }}>
                          <TextField
                            label="Method label"
                            value={newCountryMethod}
                            onChange={setNewCountryMethod}
                            placeholder="Tracked Air"
                            autoComplete="off"
                          />
                        </div>
                        <Button onClick={addCountryRule}>Add</Button>
                      </div>
                    </BlockStack>
                  </Box>
                </BlockStack>
              </Card>

              {/* Cart Drawer & Product / Tag Overrides */}
              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    3. Cart Drawer &amp; Product Overrides
                  </Text>

                  <BlockStack gap="200">
                    <Checkbox
                      label="Auto-show combined delivery window in Cart Drawer"
                      checked={form.showInCartDrawer}
                      onChange={(val) => updateField("showInCartDrawer", val)}
                      helpText="Automatically calculates the longest handling time across items in the customer's cart."
                    />
                    <Checkbox
                      label="Hide delivery estimate when selected product variant is sold out"
                      checked={form.hideWhenSoldOut}
                      onChange={(val) => updateField("hideWhenSoldOut", val)}
                    />
                  </BlockStack>

                  <Divider />

                  <BlockStack gap="200">
                    <Text as="h3" variant="headingSm">
                      Product-specific handling overrides
                    </Text>
                    {productOptions.length === 0 ? (
                      <Text as="p" variant="bodySm" tone="subdued">
                        No active products found in catalog yet.
                      </Text>
                    ) : (
                      <>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "10px",
                            alignItems: "flex-end",
                          }}
                        >
                          <div style={{ flex: "1 1 200px" }}>
                            <Select
                              label="Product"
                              options={productOptions}
                              value={overrideProductId}
                              onChange={setOverrideProductId}
                            />
                          </div>
                          <div style={{ flex: "0 1 120px" }}>
                            <TextField
                              label="Handling days"
                              type="number"
                              min={0}
                              max={90}
                              value={overrideProductDays}
                              onChange={setOverrideProductDays}
                              autoComplete="off"
                            />
                          </div>
                          <Button onClick={addProductOverride}>Set override</Button>
                        </div>

                        {Object.keys(form.productOverrides || {}).length > 0 && (
                          <BlockStack gap="200">
                            {Object.entries(form.productOverrides || {}).map(([pid, days]) => (
                              <InlineStack key={pid} align="space-between" blockAlign="center">
                                <Text as="span" variant="bodySm">
                                  {productTitleById[pid] || `Product #${pid}`} &rarr;{" "}
                                  <strong>{days} handling day(s)</strong>
                                </Text>
                                <Button
                                  size="slim"
                                  tone="critical"
                                  onClick={() => removeProductOverride(pid)}
                                >
                                  Remove
                                </Button>
                              </InlineStack>
                            ))}
                          </BlockStack>
                        )}
                      </>
                    )}
                  </BlockStack>

                  <Divider />

                  <BlockStack gap="200">
                    <Text as="h3" variant="headingSm">
                      Tag-based handling rules (e.g. preorder, custom-made)
                    </Text>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "10px",
                        alignItems: "flex-end",
                      }}
                    >
                      <div style={{ flex: "1 1 180px" }}>
                        <TextField
                          label="Product tag"
                          value={newTagName}
                          onChange={setNewTagName}
                          placeholder="e.g. preorder"
                          autoComplete="off"
                        />
                      </div>
                      <div style={{ flex: "0 1 120px" }}>
                        <TextField
                          label="Handling days"
                          type="number"
                          min={0}
                          max={90}
                          value={newTagDays}
                          onChange={setNewTagDays}
                          autoComplete="off"
                        />
                      </div>
                      <Button onClick={addTagRule}>Add rule</Button>
                    </div>

                    {(form.tagRules || []).length > 0 && (
                      <InlineStack gap="200" wrap>
                        {(form.tagRules || []).map((tr) => (
                          <Button
                            key={tr.tag}
                            size="slim"
                            onClick={() => removeTagRule(tr.tag)}
                          >
                            #{tr.tag}: {tr.days}d &times;
                          </Button>
                        ))}
                      </InlineStack>
                    )}
                  </BlockStack>
                </BlockStack>
              </Card>
            </BlockStack>
          </Layout.Section>

          {/* Right Column: Messaging, Date Format & Styling */}
          <Layout.Section variant="oneThird">
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Copy &amp; Date Format
                  </Text>

                  <BlockStack gap="200">
                    <Text as="p" variant="bodySm" tone="subdued">
                      Language presets
                    </Text>
                    <InlineStack gap="200" wrap>
                      {LANGUAGE_PRESETS.map((preset) => (
                        <Button
                          key={preset.label}
                          size="slim"
                          onClick={() => applyLanguagePreset(preset)}
                        >
                          {preset.label}
                        </Button>
                      ))}
                    </InlineStack>
                  </BlockStack>

                  <Select
                    label="Date display format"
                    options={[
                      { label: "Dec 30 – Jan 4 (Short)", value: "short" },
                      { label: "Wed, Dec 30 – Mon, Jan 4 (Weekday)", value: "weekday" },
                      { label: "December 30 – January 4 (Long)", value: "long" },
                      { label: "12/30 – 1/4 (Numeric)", value: "numeric" },
                      { label: "12月30日 – 1月4日 (Chinese)", value: "zh" },
                      { label: "2026-12-30 – 2027-01-04 (ISO)", value: "iso" },
                    ]}
                    value={form.dateFormat}
                    onChange={(val) => updateField("dateFormat", val)}
                  />

                  <TextField
                    label="Product page headline"
                    value={form.headlineTemplate}
                    onChange={(val) => updateField("headlineTemplate", val)}
                    helpText="Variables: {start}, {end}, {dispatch}, {country}, {method}"
                    autoComplete="off"
                  />

                  <Checkbox
                    label="Show dispatch & destination subtext line"
                    checked={form.showDispatchLine}
                    onChange={(val) => updateField("showDispatchLine", val)}
                  />

                  {form.showDispatchLine && (
                    <TextField
                      label="Subtext line"
                      value={form.subtextTemplate}
                      onChange={(val) => updateField("subtextTemplate", val)}
                      autoComplete="off"
                    />
                  )}

                  <TextField
                    label="Cart & drawer headline"
                    value={form.cartHeadlineTemplate}
                    onChange={(val) => updateField("cartHeadlineTemplate", val)}
                    autoComplete="off"
                  />
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Appearance &amp; Theme
                  </Text>

                  <BlockStack gap="200">
                    <Text as="p" variant="bodySm" tone="subdued">
                      Quick style presets
                    </Text>
                    <InlineStack gap="200" wrap>
                      {COLOR_PRESETS.map((preset) => (
                        <Button
                          key={preset.name}
                          size="slim"
                          onClick={() => applyColorPreset(preset)}
                        >
                          {preset.name}
                        </Button>
                      ))}
                    </InlineStack>
                  </BlockStack>

                  <Divider />

                  <BlockStack gap="300">
                    {COLOR_FIELDS.map(({ key, label }) => (
                      <div
                        key={key}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "12px",
                        }}
                      >
                        <Text as="span" variant="bodyMd">
                          {label}
                        </Text>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            width: "112px",
                            flexShrink: 0,
                          }}
                        >
                          <input
                            type="color"
                            value={form[key]}
                            onChange={(e) => updateField(key, e.target.value)}
                            style={{
                              width: "30px",
                              height: "30px",
                              border: "1px solid #d1d5db",
                              borderRadius: "6px",
                              cursor: "pointer",
                              padding: "2px",
                              backgroundColor: "#ffffff",
                            }}
                          />
                          <span
                            style={{
                              fontFamily:
                                "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                              fontSize: "12.5px",
                              color: "#6b7280",
                            }}
                          >
                            {form[key]}
                          </span>
                        </div>
                      </div>
                    ))}
                  </BlockStack>

                  <Select
                    label="Icon style"
                    options={[
                      { label: "Delivery Truck", value: "truck" },
                      { label: "Package Box", value: "package" },
                      { label: "Calendar", value: "calendar" },
                      { label: "No icon", value: "none" },
                    ]}
                    value={form.iconStyle}
                    onChange={(val) => updateField("iconStyle", val)}
                  />

                  <Select
                    label="Corner radius"
                    options={[
                      { label: "0px (Square)", value: "0" },
                      { label: "6px (Subtle)", value: "6" },
                      { label: "10px (Rounded)", value: "10" },
                      { label: "14px (Pill card)", value: "14" },
                    ]}
                    value={String(form.borderRadius)}
                    onChange={(val) => updateField("borderRadius", val)}
                  />

                  <Divider />

                  <BlockStack gap="200">
                    <Text as="p" variant="bodySm" tone="subdued">
                      Theme Editor shortcuts
                    </Text>
                    <InlineStack gap="200" wrap>
                      <Button size="slim" url={themeEditorProductUrl} external>
                        Product template
                      </Button>
                      <Button size="slim" url={themeEditorCartUrl} external>
                        Cart template
                      </Button>
                    </InlineStack>
                  </BlockStack>
                </BlockStack>
              </Card>
            </BlockStack>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}

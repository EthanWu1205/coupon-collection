import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshStatusLine } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import { plainInfo } from "./plain";

const FIELDS = actionFields<typeof Actions>();

type Coupon = ApiResponse<typeof api, "listCoupons">["coupons"][number];
type Status = Coupon["status"];
type PayFilter = "all" | "zero" | "card" | "pay";
type EntryType = Coupon["entryType"];
type SortMode = "expiry" | "recent" | "brand" | "savings";
type Section = Coupon["section"];
type QuickFilter = "all" | "ending" | "zero" | "food" | "game" | "ai" | "money" | "course";

function quickMatch(c: Coupon, q: QuickFilter): boolean {
  if (q === "all") return true;
  const tag = plainInfo(c).tag;
  if (q === "ending") {
    const d = daysLeft(c);
    return d !== null && d >= 0 && d <= 3 && effectiveStatus(c) !== "expired" && effectiveStatus(c) !== "used";
  }
  if (q === "zero") return c.zeroFinal && !c.cardRequired;
  if (q === "food") return tag === "Food";
  if (q === "game") return tag === "Game";
  if (q === "ai") return tag === "AI tool" || tag === "Software";
  if (q === "money") return tag === "Money chance";
  return tag === "Course" || tag === "Sample";
}

const STATUS_LABEL: Record<Status, string> = {
  active: "Active",
  used: "Used",
  expired: "Expired",
  unverified: "Unverified",
};
const TYPE_LABEL: Record<EntryType, string> = {
  guaranteed_claim: "Guaranteed claim",
  credits: "Free credits",
  giveaway_chance: "Giveaway chance",
  certificate: "Free certificate",
  discount_code: "Discount code",
  wish_request: "Wish / request",
};
const REGION_SUGGESTIONS = ["Worldwide", "US", "Europe", "US (CA/NV)", "US / student", "Other"];
const DISCOUNT_CATEGORIES = [
  "Food delivery",
  "Fast food",
  "Drinks & coffee",
  "Clothes & shoes",
  "Other",
];
const CATEGORY_SUGGESTIONS = [
  "Food delivery",
  "Fast food",
  "Drinks & coffee",
  "Clothes & shoes",
  "Food",
  "Software",
  "AI tools",
  "Travel",
  "Shopping",
  "Subscriptions",
  "Campus",
  "Other",
];

function todayLocal(): string {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

// Expired entries are deleted server-side; this also hides any that pass
// their date while the page is open (or in a timezone ahead of Ethan's).
function isExpired(c: Coupon): boolean {
  return c.status === "expired" || (c.expiryDate !== null && c.expiryDate < todayLocal());
}

function effectiveStatus(c: Coupon): Status {
  if ((c.status === "active" || c.status === "unverified") && c.expiryDate && c.expiryDate < todayLocal()) {
    return "expired";
  }
  return c.status;
}

function daysLeft(c: Coupon): number | null {
  if (!c.expiryDate) return null;
  const end = new Date(`${c.expiryDate}T00:00:00`);
  const now = new Date(`${todayLocal()}T00:00:00`);
  return Math.round((end.getTime() - now.getTime()) / 86400000);
}

function expiryText(c: Coupon): string {
  if (!c.expiryDate) return "No expiry listed";
  const end = new Date(`${c.expiryDate}T00:00:00`);
  const days = daysLeft(c) ?? 0;
  const date = end.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  if (days < 0) return `Expired ${date}`;
  if (days === 0) return `Ends today · ${date}`;
  if (days === 1) return `Ends tomorrow · ${date}`;
  return `Ends in ${days} days · ${date}`;
}

function verifiedText(c: Coupon): string {
  if (!c.lastVerifiedAt) return "Not verified yet";
  const d = new Date(c.lastVerifiedAt);
  return `Verified ${d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
}

function payFlag(c: Coupon): { label: string; cls: string; kind: PayFilter } {
  if (c.cardRequired) return { label: "Card required · auto-renews", cls: "flag-card", kind: "card" };
  if (c.zeroFinal) return { label: "$0 final", cls: "flag-zero", kind: "zero" };
  return { label: "Still have to pay", cls: "flag-pay", kind: "pay" };
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

interface FormState {
  brand: string;
  code: string;
  benefit: string;
  category: string;
  sourceUrl: string;
  terms: string;
  minSpend: string;
  expiryDate: string;
  status: Status;
  zeroFinal: boolean;
  region: string;
  entryType: EntryType;
  cardRequired: boolean;
  priority: "normal" | "low";
  section: Section;
  savings: string;
  savingsPct: string;
  notes: string;
}

const EMPTY_FORM: FormState = {
  brand: "",
  code: "",
  benefit: "",
  category: "Other",
  sourceUrl: "",
  terms: "",
  minSpend: "",
  expiryDate: "",
  status: "unverified",
  zeroFinal: false,
  region: "Worldwide",
  entryType: "discount_code",
  cardRequired: false,
  priority: "normal",
  section: "free",
  savings: "",
  savingsPct: "",
  notes: "",
};

export function App() {
  const queryClient = useQueryClient();
  const list = useQuery({ queryKey: ["coupons"], queryFn: () => api.listCoupons({}) });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["coupons"] });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [region, setRegion] = useState("all");
  const [typeFilter, setTypeFilter] = useState<"all" | EntryType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [payFilter, setPayFilter] = useState<PayFilter>("all");
  const [sort, setSort] = useState<SortMode>("expiry");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<number | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [tab, setTab] = useState<Section>("free");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [showUsed, setShowUsed] = useState(false);
  const [deleted, setDeleted] = useState<Coupon | null>(null);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setSelectedId(null);
      setFiltersOpen(false);
      setFormOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => { setNotice(""); setDeleted(null); }, 9000);
    return () => clearTimeout(t);
  }, [notice]);

  const refresh = useMutation({
    mutationFn: () => api.refreshCoupons({}),
    onError: () => {},
    onSettled: invalidate,
  });

  const save = useMutation({
    mutationFn: async (payload: { id: number | null; values: FormState }) => {
      const body = {
        brand: payload.values.brand.trim(),
        code: payload.values.code.trim(),
        benefit: payload.values.benefit.trim(),
        category: payload.values.category.trim() || "Other",
        sourceUrl: payload.values.sourceUrl.trim() || null,
        terms: payload.values.terms.trim(),
        minSpend: payload.values.minSpend.trim(),
        expiryDate: payload.values.expiryDate || null,
        status: payload.values.status,
        zeroFinal: payload.values.zeroFinal,
        region: payload.values.region.trim() || "Worldwide",
        entryType: payload.values.entryType,
        cardRequired: payload.values.cardRequired,
        priority: payload.values.priority,
        section: payload.values.section,
        savings: payload.values.savings.trim(),
        savingsPct: payload.values.savingsPct.trim()
          ? Math.min(100, Math.max(0, parseInt(payload.values.savingsPct, 10) || 0))
          : null,
        notes: payload.values.notes.trim(),
      };
      return payload.id === null
        ? await api.addCoupon(body)
        : await api.updateCoupon({ id: payload.id, ...body });
    },
    onSuccess: (_data, payload) => {
      setFormOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      setFormError("");
      setNotice(payload.id === null ? "Code saved." : "Changes saved.");
    },
    onError: (e) => setFormError(e instanceof Error ? e.message : "Couldn't save. Try again."),
    onSettled: invalidate,
  });

  const setStatus = useMutation({
    mutationFn: (args: { id: number; status: Status }) => api.setStatus(args),
    onError: (e) => setNotice(e instanceof Error ? e.message : "Couldn't update that code."),
    onSettled: invalidate,
  });

  const remove = useMutation({
    mutationFn: (c: Coupon) => api.deleteCoupon({ id: c.id }),
    onSuccess: (_data, c) => {
      setConfirmDeleteId(null);
      setDeleted(c);
      setNotice(`Deleted ${c.brand}.`);
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Couldn't delete that code."),
    onSettled: invalidate,
  });

  const restore = useMutation({
    mutationFn: (c: Coupon) =>
      api.addCoupon({
        brand: c.brand, code: c.code, benefit: c.benefit, category: c.category,
        sourceUrl: c.sourceUrl, terms: c.terms, minSpend: c.minSpend,
        expiryDate: c.expiryDate, status: c.status, zeroFinal: c.zeroFinal,
        region: c.region, entryType: c.entryType, cardRequired: c.cardRequired,
        priority: c.priority, section: c.section, savings: c.savings,
        savingsPct: c.savingsPct, notes: c.notes,
      }),
    onSuccess: () => { setDeleted(null); setNotice("Restored."); },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Couldn't restore that code."),
    onSettled: invalidate,
  });

  const coupons = useMemo(
    () => (list.data?.coupons ?? []).filter((c) => !isExpired(c)),
    [list.data],
  );
  const selected = coupons.find((c) => c.id === selectedId) ?? null;
  const categories = useMemo(
    () =>
      tab === "discounts"
        ? DISCOUNT_CATEGORIES
        : [...new Set(coupons.filter((c) => c.section === "free").map((c) => c.category))].sort((a, b) =>
            a.localeCompare(b),
          ),
    [coupons, tab],
  );
  const freeCount = coupons.filter((c) => c.section === "free").length;
  const discountCount = coupons.filter((c) => c.section === "discounts").length;
  const searching = search.trim().length > 0;
  const regions = useMemo(
    () => [...new Set(coupons.map((c) => c.region))].sort((a, b) => a.localeCompare(b)),
    [coupons],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = coupons.filter((c) => {
      if (!q && c.section !== tab) return false;
      if (category !== "all" && c.category !== category) return false;
      if (statusFilter !== "all" && effectiveStatus(c) !== statusFilter) return false;
      if (region !== "all" && c.region !== region) return false;
      if (typeFilter !== "all" && c.entryType !== typeFilter) return false;
      if (payFilter !== "all" && payFlag(c).kind !== payFilter) return false;
      if (!q && tab === "free" && !quickMatch(c, quickFilter)) return false;
      if (!q) return true;
      return [c.brand, c.code, c.benefit, c.category, c.region, TYPE_LABEL[c.entryType], c.terms, c.notes]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
    const sorted = [...filtered];
    if (sort === "expiry") {
      sorted.sort((a, b) => {
        if (a.expiryDate && b.expiryDate) return a.expiryDate.localeCompare(b.expiryDate);
        if (a.expiryDate) return -1;
        if (b.expiryDate) return 1;
        return b.id - a.id;
      });
    } else if (sort === "savings") {
      sorted.sort((a, b) => {
        const pa = a.savingsPct ?? -1;
        const pb = b.savingsPct ?? -1;
        if (pb !== pa) return pb - pa;
        if (a.expiryDate && b.expiryDate) return a.expiryDate.localeCompare(b.expiryDate);
        if (a.expiryDate) return -1;
        if (b.expiryDate) return 1;
        return b.id - a.id;
      });
    } else if (sort === "brand") {
      sorted.sort((a, b) => a.brand.localeCompare(b.brand) || b.id - a.id);
    } else {
      sorted.sort((a, b) => b.id - a.id);
    }
    return sorted;
  }, [coupons, search, category, region, typeFilter, statusFilter, payFilter, sort, tab, quickFilter]);

  const endingSoon = coupons.filter((c) => c.section === "free" && quickMatch(c, "ending")).length;

  const hideUsed = !searching && statusFilter === "all";
  const mainVisible = hideUsed
    ? visible.filter((c) => effectiveStatus(c) !== "used")
    : visible;
  const usedVisible = hideUsed
    ? visible.filter((c) => effectiveStatus(c) === "used")
    : [];
  const freeActive = coupons.filter(
    (c) => c.section === "free" && effectiveStatus(c) !== "expired" && effectiveStatus(c) !== "used",
  );
  const quickChips: { value: QuickFilter; label: string; count: number }[] = (
    [
      ["all", "All"],
      ["ending", "Ending in 3 days"],
      ["zero", "$0, no card"],
      ["food", "Food"],
      ["game", "Games"],
      ["ai", "AI & software"],
      ["money", "Money chance"],
      ["course", "Courses & samples"],
    ] as [QuickFilter, string][]
  )
    .map(([value, label]) => ({
      value,
      label,
      count: value === "all" ? freeActive.length : freeActive.filter((c) => quickMatch(c, value)).length,
    }))
    .filter((chip) => chip.value === "all" || chip.count > 0);

  // Start here: soonest expiry + truly $0 + broadly useful first.
  const startHere = useMemo(() => {
    const score = (c: Coupon) => {
      const d = daysLeft(c);
      let n = d === null ? 30 : d;
      if (c.entryType === "giveaway_chance" || c.entryType === "wish_request") n += 14;
      if (c.entryType === "certificate") n += 7;
      if (c.category === "Food" || c.category === "Games") n -= 2;
      if (c.category === "Software" || c.category === "AI tools") n -= 1;
      return n;
    };
    return coupons
      .filter(
        (c) =>
          c.section === "free" &&
          effectiveStatus(c) === "active" &&
          c.zeroFinal &&
          !c.cardRequired &&
          c.priority === "normal",
      )
      .sort((a, b) => score(a) - score(b) || a.id - b.id)
      .slice(0, 3);
  }, [coupons]);

  const clearAllFilters = () => {
    setQuickFilter("all");
    setSearch("");
    setCategory("all");
    setRegion("all");
    setTypeFilter("all");
    setStatusFilter("all");
    setPayFilter("all");
  };
  const activeFilters: { key: string; label: string; clear: () => void }[] = [
    ...(search.trim()
      ? [{ key: "search", label: `“${search.trim()}”`, clear: () => setSearch("") }]
      : []),
    ...(payFilter !== "all"
      ? [{
          key: "pay",
          label: payFilter === "zero" ? "$0 final" : payFilter === "card" ? "Card required" : "Still have to pay",
          clear: () => setPayFilter("all" as PayFilter),
        }]
      : []),
    ...(category !== "all" ? [{ key: "cat", label: category, clear: () => setCategory("all") }] : []),
    ...(region !== "all" ? [{ key: "reg", label: region, clear: () => setRegion("all") }] : []),
    ...(typeFilter !== "all"
      ? [{ key: "type", label: TYPE_LABEL[typeFilter], clear: () => setTypeFilter("all" as const) }]
      : []),
    ...(statusFilter !== "all"
      ? [{ key: "status", label: STATUS_LABEL[statusFilter], clear: () => setStatusFilter("all" as const) }]
      : []),
  ];

  type Bucket = "Ending soon" | "This week" | "Later" | "No expiry" | "Used";
  const bucketOf = (c: Coupon): Bucket => {
    const d = daysLeft(c);
    if (d === null) return "No expiry";
    if (d <= 3) return "Ending soon";
    if (d <= 7) return "This week";
    return "Later";
  };
  const baseGroups: { label: Bucket | null; items: Coupon[] }[] =
    sort === "expiry"
      ? (["Ending soon", "This week", "Later", "No expiry"] as Bucket[])
          .map((label) => ({ label, items: mainVisible.filter((c) => bucketOf(c) === label) }))
          .filter((g) => g.items.length > 0)
      : [{ label: null, items: mainVisible }];
  const groups =
    showUsed && usedVisible.length > 0
      ? [...baseGroups, { label: "Used" as Bucket, items: usedVisible }]
      : baseGroups;

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, section: tab, category: tab === "discounts" ? "Fast food" : "Other", zeroFinal: tab === "free" });
    setFormError("");
    setFormOpen(true);
  }

  function openEdit(c: Coupon) {
    setEditing(c);
    setForm({
      brand: c.brand,
      code: c.code,
      benefit: c.benefit,
      category: c.category,
      sourceUrl: c.sourceUrl ?? "",
      terms: c.terms,
      minSpend: c.minSpend,
      expiryDate: c.expiryDate ?? "",
      status: c.status,
      zeroFinal: c.zeroFinal,
      region: c.region,
      entryType: c.entryType,
      cardRequired: c.cardRequired,
      priority: c.priority,
      section: c.section,
      savings: c.savings,
      savingsPct: c.savingsPct === null ? "" : String(c.savingsPct),
      notes: c.notes,
    });
    setFormError("");
    setFormOpen(true);
  }

  function submitForm(e: FormEvent) {
    e.preventDefault();
    if (!form.brand.trim()) return setFormError("Brand is required.");
    if (!form.benefit.trim()) return setFormError("Say what it gives.");
    if (form.expiryDate && form.expiryDate < todayLocal()) {
      return setFormError("That expiry date has already passed — expired deals get deleted from the list, so use a future date or leave it blank.");
    }
    if (form.sourceUrl.trim()) {
      try {
        const u = new URL(form.sourceUrl.trim());
        if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("bad");
      } catch {
        return setFormError("Source link needs to be a full web address, starting with https://");
      }
    }
    setFormError("");
    save.mutate({ id: editing?.id ?? null, values: form });
  }

  async function onCopy(c: Coupon) {
    const ok = await copyText(c.code);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    if (ok) {
      setCopyFailedId(null);
      setCopiedId(c.id);
    } else {
      setCopiedId(null);
      setCopyFailedId(c.id);
    }
    copyTimer.current = setTimeout(() => {
      setCopiedId(null);
      setCopyFailedId(null);
    }, 1600);
  }

  const inputCls =
    "squircle-sm w-full border border-[var(--border-strong)] bg-[var(--field)] px-3.5 py-3 text-base text-[var(--text)] outline-none focus:border-[var(--accent)]";
  const labelCls = "block text-[15px] font-medium text-[var(--dim)] mb-1.5";
  const filterLabelCls = "block text-[13px] font-medium tracking-[0.02em] text-[var(--dim)]";
  const filterSelectCls = "field-line w-full py-2 text-base text-[var(--text)]";

  return (
    <div className="grain min-h-screen text-[var(--text)]">
      <header className="poster">
        <div className="poster-art" aria-hidden="true">
          <div className="poster-sun" />
          <div className="poster-arch" />
          <div className="poster-olive" />
          <div className="poster-halftone" />
          <div className="poster-rules" />
          <div className="poster-square" />
          <div className="poster-stub">
            <span className="poster-stamp">Admit
              <br />
              one
            </span>
            <span className="poster-stub-text">keep this stub</span>
          </div>
          <div className="poster-perf" />
        </div>
        <div className="relative z-[2] mx-auto flex min-h-[172px] w-full max-w-3xl flex-col justify-end px-5 pb-7 pt-safe sm:min-h-[212px] sm:px-8 sm:pb-9">
          <div className="poster-title-rule" aria-hidden="true" />
          <h1 className="display-serif text-[36px] font-semibold leading-[1.05] text-[var(--text)] sm:text-[46px]">
            Codes
          </h1>
          {coupons.length === 0 ? (
            <p className="mt-2 text-[15px] font-medium text-[var(--dim)]">Nothing saved yet.</p>
          ) : (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[14px] font-semibold text-[var(--dim)]">
              <span>{freeCount} free</span>
              <span aria-hidden="true">·</span>
              <span>{discountCount} discounts</span>
              {endingSoon > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setTab("free");
                    clearAllFilters();
                    setQuickFilter("ending");
                    document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  aria-label={`Show ${endingSoon} offers ending in 3 days`}
                  className="press squircle-sm border-2 border-[var(--red)] px-2.5 py-1 text-[13px] font-bold text-[var(--red)]"
                >
                  {endingSoon} ending in 3 days →
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-5 pb-20 pt-1 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <button
            type="button"
            onClick={openAdd}
            className="press squircle-sm shrink-0 border-2 border-[var(--border-strong)] px-3.5 py-1.5 text-[14px] font-semibold text-[var(--text)]"
          >
            + Add code
          </button>
          <button
            type="button"
            onClick={() => refresh.mutate()}
            disabled={refresh.isPending}
            className="press py-1.5 text-[14px] font-semibold text-[var(--accent)] disabled:opacity-50"
            aria-label="Check for new verified codes now"
          >
            {refresh.isPending ? "Starting check…" : "Check for new codes"}
          </button>
          <RefreshStatusLine status={list.data?.status} mutation={refresh} className="ml-auto text-[13px] text-[var(--dim)]" />
        </div>

        {notice && (
          <div role="status" className="fade-in mt-3 flex items-center gap-4 text-[15px] text-[var(--dim)]">
            <span>{notice}</span>
            {deleted && (
              <button
                type="button"
                onClick={() => restore.mutate(deleted)}
                disabled={restore.isPending}
                className="press py-1 font-bold text-[var(--accent)] disabled:opacity-50"
                aria-label={`Undo delete of ${deleted.brand}`}
              >
                Undo
              </button>
            )}
            <button
              type="button"
              onClick={() => { setNotice(""); setDeleted(null); }}
              className="press px-1 py-1 text-[var(--dim)]"
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <div className="mt-5 flex gap-8 border-b-2 border-[var(--border)]" role="tablist" aria-label="Sections">
          {(
            [
              ["free", "Free", freeCount],
              ["discounts", "Discounts", discountCount],
            ] as [Section, string, number][]
          ).map(([value, label, count]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value && !searching}
              aria-label={`${label} section, ${count} saved`}
              onClick={() => {
                setTab(value);
                setCategory("all");
                setSearch("");
                setShowUsed(false);
                if (value === "free" && sort === "savings") setSort("expiry");
              }}
              className={`press -mb-[2px] border-b-[3px] pb-2.5 pt-1 text-[20px] font-bold ${
                tab === value && !searching
                  ? "border-[var(--accent)] text-[var(--text)]"
                  : "border-transparent text-[var(--dim)]"
              }`}
            >
              {label}{" "}
              <span className="font-mono text-[14px] font-bold text-[var(--accent)]">{count}</span>
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[14px] leading-5 text-[var(--dim)]">
          {searching
            ? "Searching both sections — Free and Discounts."
            : tab === "free"
              ? "Mostly $0. Card-required or still-pay ones are flagged, never hidden."
              : "Still pay, just less. For when you order food, fast food, drinks, or clothes — check here before you check out."}
        </p>

        <div className="toolbar-sticky -mx-5 mt-4 px-5 sm:-mx-8 sm:px-8">
          <div className="flex items-center gap-2">
            <label htmlFor="search" className="sr-only">
              Search
            </label>
            <input
              id="search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand, code, or deal…"
              className="field-line min-w-0 flex-1 py-2.5 text-[17px] text-[var(--text)] placeholder:text-[var(--dim)]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="press shrink-0 px-2 py-2 text-[15px] font-semibold text-[var(--accent)]"
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2.5">
              <label htmlFor="sort" className={filterLabelCls}>
                Sort
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortMode)}
                className="field-line py-2 text-[15px] font-semibold text-[var(--text)]"
              >
                <option value="expiry">Expiry</option>
                <option value="recent">Recently added</option>
                <option value="brand">Brand A–Z</option>
                {(tab === "discounts" || searching) && <option value="savings">Biggest % off</option>}
              </select>
            </div>
            <p className="text-[13px] font-medium text-[var(--dim)]" role="status">
              {list.data
                ? `${mainVisible.length} ${searching ? "matches" : tab === "free" ? "free offers" : "discounts"}`
                : ""}
            </p>
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-haspopup="dialog"
              className="press ml-auto py-2 text-[15px] font-semibold text-[var(--accent)]"
            >
              Filters{activeFilters.length > 0 ? ` (${activeFilters.length})` : ""}
            </button>
          </div>
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pb-3" aria-label="Active filters">
              {activeFilters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={f.clear}
                  aria-label={`Remove filter ${f.label}`}
                  className="press squircle-sm border border-[var(--border-strong)] px-3 py-1.5 text-[14px] font-medium"
                >
                  {f.label} <span aria-hidden="true">×</span>
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="press px-2 py-1.5 text-[14px] font-semibold text-[var(--accent)]"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {tab === "free" && !searching && (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Quick filters">
            {quickChips.map((chip) => (
              <button
                key={chip.value}
                type="button"
                aria-pressed={quickFilter === chip.value}
                aria-label={`Show ${chip.label}, ${chip.count} offers`}
                onClick={() => setQuickFilter(chip.value)}
                className={`press squircle-sm border-2 px-3 py-1.5 text-[14px] font-semibold ${
                  quickFilter === chip.value
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                    : "border-[var(--border-strong)] text-[var(--text)]"
                }`}
              >
                {chip.label}{" "}
                <span className={quickFilter === chip.value ? "" : "text-[var(--accent)]"}>{chip.count}</span>
              </button>
            ))}
          </div>
        )}
        {tab === "discounts" && !searching && (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Discount categories">
            {["all", ...DISCOUNT_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                aria-label={`Show ${cat === "all" ? "all discount categories" : cat}`}
                onClick={() => setCategory(cat)}
                className={`press squircle-sm border-2 px-3.5 py-2 text-[15px] font-semibold ${
                  category === cat
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                    : "border-[var(--border-strong)] text-[var(--text)]"
                }`}
              >
                {cat === "all" ? "All" : cat}
              </button>
            ))}
          </div>
        )}

        {tab === "free" && !searching && quickFilter === "all" && activeFilters.length === 0 && startHere.length > 0 && (
          <section aria-label="Start here" className="mt-7">
            <h2 className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-[var(--accent)]">
              Start here{" "}
              <span className="font-semibold normal-case tracking-normal text-[var(--dim)]">
                — best right now, ending soonest, truly $0
              </span>
            </h2>
            <ul className="mt-2">
              {startHere.map((c, i) => (
                <li key={c.id} className="border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    aria-label={`Start here ${i + 1}: ${c.brand}. ${plainInfo(c).one}`}
                    className="press flex w-full items-baseline gap-3.5 py-3 text-left"
                  >
                    <span className="font-mono text-[13px] font-bold text-[var(--accent)]">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="serif-name block text-[16px] leading-snug">{c.brand}</span>
                      <span className="mt-0.5 block text-[14px] leading-5 text-[var(--dim)]">
                        {plainInfo(c).one}
                      </span>
                    </span>
                    <span className="shrink-0 text-[13px] font-bold text-[var(--red)]">
                      {expiryText(c).split(" · ")[0]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {list.isPending && <p className="mt-16 text-[15px] text-[var(--dim)]">Loading…</p>}
        {list.error && (
          <div className="mt-16">
            <p className="text-[15px] text-[var(--red)]">Couldn't load your codes.</p>
            <button
              type="button"
              onClick={() => list.refetch()}
              className="press mt-2 py-1 text-[15px] text-[var(--accent)]"
            >
              Try again
            </button>
          </div>
        )}

        {list.data && coupons.length === 0 && (
          <div className="mt-20 max-w-md">
            <p className="display-serif text-[26px] font-semibold">No codes yet.</p>
            <p className="mt-3 text-base leading-[1.6] text-[var(--dim)]">
              When a legitimate code turns up in the Discount Code Hunt chat, or the daily check
              verifies one on a brand's own page, it lands here with its terms and expiry. You can
              also add one yourself.
            </p>
            <button
              type="button"
              onClick={openAdd}
              className="press squircle-sm mt-6 border border-[var(--border-strong)] px-5 py-2.5 text-[15px]"
            >
              Add the first code
            </button>
          </div>
        )}

        {list.data && coupons.length > 0 && mainVisible.length === 0 && usedVisible.length === 0 && (
          <p className="mt-16 text-[15px] text-[var(--dim)]">
            {searching
              ? "Nothing in Free or Discounts matches that search."
              : tab === "discounts"
                ? "No discounts here yet in this category. The daily check hunts food delivery, fast food, drinks, and clothes deals."
                : quickFilter !== "all"
                  ? "Nothing in this quick filter right now."
                  : "Nothing matches those filters. Try removing one, or start over."}{" "}
            <button
              type="button"
              className="press py-1 text-[var(--accent)]"
              onClick={clearAllFilters}
            >
              Clear filters
            </button>
          </p>
        )}

        <div id="offers" className="mt-2 scroll-mt-32">
          {groups.map((group, gi) => {
            const base = groups.slice(0, gi).reduce((n, g) => n + g.items.length, 0);
            return (
              <section key={group.label ?? "all"} aria-label={group.label ?? "Codes"}>
                {group.label && (
                  <h2 className="bucket-head -mx-5 px-5 sm:-mx-8 sm:px-8">
                    <span>{group.label}</span>
                    <span className="bucket-count">{group.items.length}</span>
                  </h2>
                )}
                <ul>
                  {group.items.map((c, i) => {
                    const status = effectiveStatus(c);
                    const dimmed = status === "used" || status === "expired";
                    const flag = payFlag(c);
                    const left = daysLeft(c);
                    const urgent = left !== null && left >= 0 && left <= 3 && status !== "expired" && status !== "used";
                    const plain = plainInfo(c);
                    if (c.section === "free") {
                      return (
                        <li
                          key={c.id}
                          onClick={() => setSelectedId(c.id)}
                          className="wipe-row row-in -mx-5 cursor-pointer border-t border-[var(--border)] px-5 sm:-mx-8 sm:px-8"
                          style={{ animationDelay: `${Math.min((base + i) * 45, 360)}ms` }}
                        >
                          <div className="wipe-fill" aria-hidden="true" />
                          <div className={`wipe-content py-5 ${dimmed ? "opacity-[0.65]" : ""}`}>
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); setSelectedId(c.id); }}
                                aria-haspopup="dialog"
                                aria-label={`What is ${c.brand}? ${plain.one}`}
                                className="press min-w-0 flex-1 text-left"
                              >
                                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                  <span className="wipe-name serif-name text-[19px] font-semibold leading-[1.3] text-[var(--text)] sm:text-[21px]">
                                    {c.brand}
                                  </span>
                                  <span className="inv-border squircle-sm border border-[var(--border-strong)] px-1.5 py-px text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dim)]">
                                    {plain.tag}
                                  </span>
                                </span>
                                <span className="inv mt-1 block max-w-xl text-[16px] font-medium leading-[1.45] text-[var(--text)]">
                                  {plain.one}
                                </span>
                              </button>
                              <span className="inv-dim shrink-0 pt-0.5 text-[20px] leading-none text-[var(--dim)]" aria-hidden="true">›</span>
                            </div>
                            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                              <span className={`stamp inv-border squircle-sm inline-block border-2 px-2 py-0.5 text-[12px] font-bold ${flag.cls}`}>
                                {flag.label}
                              </span>
                              <span className={`inv text-[14px] font-semibold ${urgent ? "text-[var(--red)]" : "text-[var(--text)]"}`}>
                                {expiryText(c)}
                              </span>
                              {c.minSpend && (
                                <span className="inv-dim text-[13px] font-semibold text-[var(--dim)]">{/^[\$\d]/.test(c.minSpend) ? `Min spend ${c.minSpend}` : c.minSpend}</span>
                              )}
                              {status === "unverified" && (
                                <span className="inv-dim text-[13px] font-semibold text-[var(--amber)]">Reported · not verified</span>
                              )}
                              {searching && (
                                <span className="inv-dim text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--dim)]">Free section</span>
                              )}
                            </div>
                            {c.code && (
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); onCopy(c); }}
                                aria-label={`Copy code ${c.code} for ${c.brand}`}
                                className="press inv-border squircle-sm mt-3 flex min-h-[48px] w-full items-center justify-between gap-4 border-2 border-dashed border-[var(--border-strong)] px-4 py-2.5 text-left sm:max-w-md"
                              >
                                <code className="inv min-w-0 break-all font-mono text-[16px] font-semibold tracking-[0.02em] sm:text-[18px]">
                                  {c.code}
                                </code>
                                <span className="inv shrink-0 text-[14px] font-bold text-[var(--accent)]">
                                  {copiedId === c.id ? "Copied ✓" : copyFailedId === c.id ? "Copy failed" : "Copy"}
                                </span>
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    }
                    return (
                      <li
                        key={c.id}
                        onClick={() => setSelectedId(c.id)}
                        className="wipe-row row-in -mx-5 cursor-pointer border-t border-[var(--border)] px-5 sm:-mx-8 sm:px-8"
                        style={{ animationDelay: `${Math.min((base + i) * 45, 360)}ms` }}
                      >
                        <div className="wipe-fill" aria-hidden="true" />
                        <div className={`wipe-content py-6 sm:py-7 ${dimmed ? "opacity-[0.65]" : ""}`}>
                          <div className="flex gap-4 sm:gap-6">
                            <span className="inv pt-1.5 font-mono text-[13px] font-bold text-[var(--accent)]">
                              {String(base + i + 1).padStart(2, "0")}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); setSelectedId(c.id); }}
                                  aria-haspopup="dialog"
                                  aria-label={`What is ${c.brand}? ${plain.one}`}
                                  className="press min-w-0 text-left"
                                >
                                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                    <span className="wipe-name serif-name text-[21px] font-semibold leading-[1.3] text-[var(--text)] sm:text-[24px]">
                                      {c.brand}
                                    </span>
                                    <span className="inv-border squircle-sm border border-[var(--border-strong)] px-2 py-0.5 text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--dim)]">
                                      {plain.tag}
                                    </span>
                                  </span>
                                  <span className="inv mt-2 block max-w-xl text-[17px] font-medium leading-[1.5] text-[var(--text)]">
                                    {plain.one}
                                  </span>
                                  <span className="inv-dim mt-1 block max-w-xl text-[15px] leading-6 text-[var(--dim)]">
                                    {c.benefit}
                                  </span>
                                </button>
                                <div className="shrink-0 sm:pt-1 sm:text-right">
                                  {c.savings && (
                                    <p className="inv mb-1.5 text-[24px] font-extrabold leading-none text-[var(--accent)]">
                                      {c.savings}
                                    </p>
                                  )}
                                  <span
                                    className={`stamp inv-border squircle-sm inline-block border-2 px-3 py-1.5 text-[13px] font-bold ${flag.cls}`}
                                  >
                                    {flag.label}
                                  </span>
                                  <p
                                    className={`inv mt-2 text-[15px] font-semibold ${
                                      urgent ? "text-[var(--red)]" : "text-[var(--text)]"
                                    }`}
                                  >
                                    {expiryText(c)}
                                  </p>
                                  {c.minSpend && (
                                    <p className="inv-dim mt-1 text-[14px] font-semibold text-[var(--dim)]">
                                      Min spend {c.minSpend}
                                    </p>
                                  )}
                                  {status === "unverified" && (
                                    <p className="inv-dim mt-1 text-[14px] font-semibold text-[var(--amber)]">
                                      Reported · not verified
                                    </p>
                                  )}
                                  {searching && (
                                    <p className="inv-dim mt-1 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--dim)]">
                                      Discounts section
                                    </p>
                                  )}
                                </div>
                              </div>

                              {c.code ? (
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); onCopy(c); }}
                                  aria-label={`Copy code ${c.code} for ${c.brand}`}
                                  className="press inv-border squircle-sm mt-4 flex min-h-[52px] w-full items-center justify-between gap-4 border-2 border-dashed border-[var(--border-strong)] px-4 py-3 text-left sm:max-w-md"
                                >
                                  <code className="inv min-w-0 break-all font-mono text-[17px] font-semibold tracking-[0.02em] sm:text-[20px] sm:tracking-[0.06em]">
                                    {c.code}
                                  </code>
                                  <span className="inv shrink-0 text-[15px] font-bold text-[var(--accent)]">
                                    {copiedId === c.id
                                      ? "Copied ✓"
                                      : copyFailedId === c.id
                                        ? "Copy failed"
                                        : "Copy"}
                                  </span>
                                </button>
                              ) : c.section === "discounts" ? (
                                <div className="inv-border squircle-sm mt-4 flex min-h-[52px] w-full items-center border-2 border-dashed border-[var(--border-strong)] px-4 py-3 sm:max-w-md">
                                  <span className="inv text-[16px] font-semibold">
                                    {plain.codeLabel ?? "In app · no code"}
                                  </span>
                                </div>
                              ) : null}

                              <span className="inv-dim mt-1 inline-block py-2.5 text-[15px] font-semibold text-[var(--dim)]" aria-hidden="true">
                                What is this? →
                              </span>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>

        {usedVisible.length > 0 && (
          <button
            type="button"
            onClick={() => setShowUsed((v) => !v)}
            aria-expanded={showUsed}
            className="press mt-8 py-2 text-[15px] font-semibold text-[var(--dim)]"
          >
            {showUsed ? "Hide" : "Show"} {usedVisible.length} used {showUsed ? "↑" : "↓"}
          </button>
        )}

        {coupons.length > 0 && (
          <footer className="mt-12 border-t border-[var(--border)] pt-4 text-[14px] leading-[1.6] text-[var(--dim)]">
            <details>
              <summary className="press cursor-pointer py-1 font-semibold text-[var(--dim)]">
                How this collection works
              </summary>
              <p className="mt-2">Free: worldwide first, student offers low priority. Discounts: still pay, just less — food delivery, fast food, drinks &amp; coffee, clothes &amp; shoes. Checks run daily for both sections; once a deal expires it's deleted from the list, not kept around.</p>
              <p className="mt-1">
                Scam filter: only official-channel giveaways with no payment to receive. Anything asking
                for a fee, deposit, card, wallet connect, or login to "claim" is a scam and stays out.
              </p>
            </details>
          </footer>
        )}
      </main>

      {showTop && !selected && !filtersOpen && !formOpen && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="press squircle-sm fixed bottom-safe-offset-6 right-5 z-40 border-2 border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-[14px] font-bold text-[var(--text)] shadow-lg"
        >
          ↑ Top
        </button>
      )}

      {selected && (() => {
        const c = selected;
        const plain = plainInfo(c);
        const status = effectiveStatus(c);
        const flag = payFlag(c);
        const left = daysLeft(c);
        const urgent = left !== null && left >= 0 && left <= 3 && status !== "expired" && status !== "used";
        const sectionCls = "text-[13px] font-extrabold uppercase tracking-[0.12em] text-[var(--accent)]";
        return (
          <div
            className="sheet-backdrop fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`Details for ${c.brand}`}
            onClick={() => setSelectedId(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="sheet-in squircle flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
            >
              <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
                <span className="h-1.5 w-10 rounded-full bg-[var(--border-strong)]" />
              </div>
              <div className="overflow-y-auto p-6 pt-4 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="squircle-sm border border-[var(--border-strong)] px-2 py-0.5 text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--dim)]">
                    {plain.tag}
                  </span>
                  <span className={`stamp squircle-sm border-2 px-2.5 py-1 text-[12px] font-bold ${flag.cls}`}>
                    {flag.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="press squircle-sm shrink-0 border border-[var(--border-strong)] px-3 py-1.5 text-[14px] font-semibold text-[var(--dim)]"
                  aria-label={`Close details for ${c.brand}`}
                >
                  Close ×
                </button>
              </div>

              <h2 className="serif-name mt-4 text-[26px] font-semibold leading-[1.25]">{c.brand}</h2>
              {c.savings && (
                <p className="mt-1 text-[30px] font-extrabold leading-tight text-[var(--accent)]">{c.savings}</p>
              )}
              <p className="mt-2 text-[18px] font-medium leading-[1.5]">{plain.one}</p>
              <p className={`mt-2 text-[15px] font-semibold ${urgent ? "text-[var(--red)]" : "text-[var(--dim)]"}`}>
                {expiryText(c)} · {STATUS_LABEL[status]}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[13px] font-semibold text-[var(--dim)]">
                <span className="squircle-sm border border-[var(--border)] px-2 py-1">{c.region}</span>
                <span className="squircle-sm border border-[var(--border)] px-2 py-1">{c.category}</span>
                {c.minSpend && <span className="squircle-sm border border-[var(--border)] px-2 py-1">Min spend {c.minSpend}</span>}
                <span className="squircle-sm border border-[var(--border)] px-2 py-1">{verifiedText(c)}</span>
              </div>

              <h3 className={`${sectionCls} mt-7`}>What it is</h3>
              <p className="mt-1.5 text-base leading-[1.6]">{plain.what}</p>

              <h3 className={`${sectionCls} mt-6`}>What you get</h3>
              <p className="mt-1.5 text-base leading-[1.6]">{c.benefit}</p>

              <h3 className={`${sectionCls} mt-6`}>{c.section === "discounts" ? "How to use" : "How to claim"}</h3>
              <ol className="mt-2 space-y-2">
                {plain.steps.map((step, i) => (
                  <li key={i} className="flex gap-3 text-base leading-[1.55]">
                    <span className="font-mono text-[14px] font-bold text-[var(--accent)]">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <h3 className={`${sectionCls} mt-6`}>The catch</h3>
              <p className="mt-1.5 text-base leading-[1.6]">{plain.catchText}</p>
              {(c.terms || c.minSpend || c.notes) && (
                <p className="mt-3 text-[14px] leading-6 text-[var(--dim)]">
                  {c.minSpend ? `Minimum spend: ${c.minSpend}. ` : ""}
                  {c.terms}
                  {c.notes ? ` ${c.notes}` : ""}
                </p>
              )}
              <p className="mt-3 text-[14px] leading-6 text-[var(--dim)]">
                {c.section === "discounts" ? "Discounts" : "Free"} · {TYPE_LABEL[c.entryType]}
                {c.priority === "low" ? " · low priority" : ""}
                {c.sourceUrl && (
                  <>
                    {" · "}
                    <a
                      href={c.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-1 font-semibold text-[var(--accent)] underline underline-offset-4"
                      aria-label={`Source for ${c.brand}`}
                    >
                      Source
                    </a>
                  </>
                )}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-1 border-t border-[var(--border)] pt-3 text-[15px] font-medium">
                {status !== "used" ? (
                  <button
                    type="button"
                    onClick={() => setStatus.mutate({ id: c.id, status: "used" })}
                    className="press py-2.5 text-[var(--dim)]"
                    aria-label={`Mark ${c.brand} used`}
                  >
                    Mark used
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStatus.mutate({ id: c.id, status: "active" })}
                    className="press py-2.5 text-[var(--dim)]"
                    aria-label={`Mark ${c.brand} active again`}
                  >
                    Mark active
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { setSelectedId(null); openEdit(c); }}
                  className="press py-2.5 text-[var(--dim)]"
                  aria-label={`Edit ${c.brand}`}
                >
                  Edit
                </button>
                {confirmDeleteId === c.id ? (
                  <>
                    <span className="font-semibold text-[var(--red)]">Delete this?</span>
                    <button
                      type="button"
                      onClick={() => { remove.mutate(c); setSelectedId(null); }}
                      disabled={remove.isPending}
                      className="press py-2.5 font-medium text-[var(--red)] disabled:opacity-50"
                      aria-label={`Confirm delete ${c.brand}`}
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="press py-2.5 text-[var(--dim)]"
                    >
                      Keep
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(c.id)}
                    className="press py-2.5 text-[var(--dim)]"
                    aria-label={`Delete ${c.brand}`}
                  >
                    Delete
                  </button>
                )}
              </div>
              </div>
              <div className="border-t border-[var(--border)] bg-[var(--surface)] p-4 pb-safe sm:px-8">
              <div className="space-y-2.5">
                {c.code && (
                  <button
                    type="button"
                    onClick={() => onCopy(c)}
                    aria-label={`Copy code ${c.code} for ${c.brand}`}
                    className="press squircle-sm flex min-h-[56px] w-full items-center justify-between gap-4 bg-[var(--accent)] px-5 py-3.5 text-left text-[var(--on-accent)]"
                  >
                    <code className="min-w-0 break-all font-mono text-[18px] font-semibold">{c.code}</code>
                    <span className="shrink-0 text-[15px] font-bold">
                      {copiedId === c.id ? "Copied ✓" : copyFailedId === c.id ? "Copy failed" : "Copy code"}
                    </span>
                  </button>
                )}
                {c.sourceUrl && (
                  <a
                    href={c.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open claim page for ${c.brand}`}
                    className={`press squircle-sm flex min-h-[56px] w-full items-center justify-center px-5 py-3.5 text-base font-semibold ${
                      c.code
                        ? "border-2 border-[var(--border-strong)] text-[var(--text)]"
                        : "bg-[var(--accent)] text-[var(--on-accent)]"
                    }`}
                  >
                    Open claim page →
                  </a>
                )}
                {!c.code && c.section === "discounts" && (
                  <div className="squircle-sm flex min-h-[56px] w-full items-center justify-center border-2 border-dashed border-[var(--border-strong)] px-5 py-3.5 text-base font-semibold">
                    {plain.codeLabel ?? "In app · no code"}
                  </div>
                )}
                {!c.code && !c.sourceUrl && (
                  <p className="text-[15px] text-[var(--dim)]">No code and no claim link saved yet — check the catch above before acting.</p>
                )}
              </div>

              </div>
            </div>
          </div>
        );
      })()}

      {filtersOpen && (
        <div
          className="sheet-backdrop fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
          onClick={() => setFiltersOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="sheet-in squircle max-h-[92dvh] w-full max-w-lg overflow-y-auto border border-[var(--border-strong)] bg-[var(--surface)] p-6 pb-safe text-[var(--text)]"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Filters</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="press px-2 py-1 text-[15px] text-[var(--dim)]"
                aria-label="Close filters"
              >
                Close
              </button>
            </div>

            <p className={`${filterLabelCls} mt-5`}>Final total</p>
            <div className="flex flex-wrap gap-x-6 gap-y-1" role="group" aria-label="Filter by final total">
              {(
                [
                  ["all", "All"],
                  ["zero", "$0 final"],
                  ["card", "Card required"],
                  ["pay", "Still have to pay"],
                ] as [PayFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={payFilter === value}
                  onClick={() => setPayFilter(value)}
                  className={`press border-b-2 py-2.5 text-[15px] ${
                    payFilter === value
                      ? "border-[var(--accent)] font-semibold text-[var(--text)]"
                      : "border-transparent text-[var(--dim)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
              <div>
                <label htmlFor="filter-category" className={filterLabelCls}>Category</label>
                <select id="filter-category" value={category} onChange={(e) => setCategory(e.target.value)} className={filterSelectCls}>
                  <option value="all">All</option>
                  {categories.map((c) => (<option key={c} value={c}>{c}</option>))}
                </select>
              </div>
              <div>
                <label htmlFor="filter-region" className={filterLabelCls}>Region</label>
                <select id="filter-region" value={region} onChange={(e) => setRegion(e.target.value)} className={filterSelectCls}>
                  <option value="all">All</option>
                  {regions.map((r) => (<option key={r} value={r}>{r}</option>))}
                </select>
              </div>
              <div>
                <label htmlFor="filter-type" className={filterLabelCls}>Type</label>
                <select id="filter-type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as "all" | EntryType)} className={filterSelectCls}>
                  <option value="all">All</option>
                  {(Object.keys(TYPE_LABEL) as EntryType[]).map((ty) => (<option key={ty} value={ty}>{TYPE_LABEL[ty]}</option>))}
                </select>
              </div>
              <div>
                <label htmlFor="filter-status" className={filterLabelCls}>Status</label>
                <select id="filter-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | Status)} className={filterSelectCls}>
                  <option value="all">All</option>
                  {(Object.keys(STATUS_LABEL) as Status[])
                    .filter((s) => s !== "expired")
                    .map((s) => (<option key={s} value={s}>{STATUS_LABEL[s]}</option>))}
                </select>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-6">
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="press squircle-sm flex-1 bg-[var(--accent)] px-4 py-3.5 text-base font-semibold text-[var(--on-accent)]"
              >
                Show {mainVisible.length} {mainVisible.length === 1 ? "code" : "codes"}
              </button>
              <button type="button" onClick={clearAllFilters} className="press py-2.5 text-[15px] font-semibold text-[var(--accent)]">
                Clear all
              </button>
            </div>
          </div>
        </div>
      )}

      {formOpen && (
        <div
          className="sheet-backdrop fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? "Edit code" : "Add code"}
          onClick={() => setFormOpen(false)}
        >
          <form
            onSubmit={submitForm}
            onClick={(e) => e.stopPropagation()}
            className="sheet-in squircle flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
          >
            <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
              <span className="h-1.5 w-10 rounded-full bg-[var(--border-strong)]" />
            </div>
            <div className="overflow-y-auto p-6 pt-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{editing ? "Edit code" : "Add code"}</h2>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="press squircle-sm border border-[var(--border-strong)] px-3 py-1.5 text-[14px] font-semibold text-[var(--dim)]"
                  aria-label="Close form"
                >
                  Close ×
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Section">
                {(
                  [
                    ["free", "Free · $0 final"],
                    ["discounts", "Discounts · still pay"],
                  ] as [Section, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={form.section === value}
                    onClick={() =>
                      setForm({
                        ...form,
                        section: value,
                        zeroFinal: value === "free" ? form.zeroFinal : false,
                        category:
                          value === "discounts" && !DISCOUNT_CATEGORIES.includes(form.category)
                            ? "Fast food"
                            : form.category,
                      })
                    }
                    className={`press squircle-sm border-2 px-3 py-2.5 text-[14px] font-bold ${
                      form.section === value
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                        : "border-[var(--border-strong)] text-[var(--text)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-brand" className={labelCls}>Brand / store *</label>
                    <input
                      id="f-brand"
                      {...FIELDS.addCoupon.brand}
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      className={inputCls}
                      autoComplete="off"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-code" className={labelCls}>Code (if any)</label>
                    <input
                      id="f-code"
                      {...FIELDS.addCoupon.code}
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value })}
                      className={`${inputCls} font-mono`}
                      autoComplete="off"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="f-benefit" className={labelCls}>What it gives *</label>
                  <input
                    id="f-benefit"
                    {...FIELDS.addCoupon.benefit}
                    value={form.benefit}
                    onChange={(e) => setForm({ ...form, benefit: e.target.value })}
                    placeholder="e.g. Free month, no card needed"
                    className={inputCls}
                  />
                </div>

                {form.section === "discounts" && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="f-savings" className={labelCls}>Savings, big and clear</label>
                      <input
                        id="f-savings"
                        {...FIELDS.addCoupon.savings}
                        value={form.savings}
                        onChange={(e) => setForm({ ...form, savings: e.target.value })}
                        placeholder="25% off, $5 off, Free fries"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="f-savings-pct" className={labelCls}>Percent off (for sorting)</label>
                      <input
                        id="f-savings-pct"
                        type="number"
                        min={0}
                        max={100}
                        value={form.savingsPct}
                        onChange={(e) => setForm({ ...form, savingsPct: e.target.value })}
                        placeholder="25"
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}

                {form.section === "free" && (
                  <label className="flex cursor-pointer items-start gap-3 py-1">
                    <input
                      type="checkbox"
                      checked={form.zeroFinal}
                      onChange={(e) => setForm({ ...form, zeroFinal: e.target.checked })}
                      className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
                      aria-label="Makes the final total $0"
                    />
                    <span className="text-[15px] leading-6">
                      Makes the final total $0
                      <span className="block text-[var(--dim)]">
                        Leave off if you'd still pay something. Those get flagged “Still have to pay”.
                      </span>
                    </span>
                  </label>
                )}

                <label className="flex cursor-pointer items-start gap-3 py-1">
                  <input
                    type="checkbox"
                    checked={form.cardRequired}
                    onChange={(e) => setForm({ ...form, cardRequired: e.target.checked })}
                    className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
                    aria-label="Card required, auto-renews"
                  />
                  <span className="text-[15px] leading-6">
                    Card required / auto-renews
                    <span className="block text-[var(--dim)]">
                      Flagged red and never shown as free, even at $0 today.
                    </span>
                  </span>
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-expiry" className={labelCls}>Expiry date</label>
                    <input
                      id="f-expiry"
                      type="date"
                      value={form.expiryDate}
                      onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-min" className={labelCls}>Minimum spend</label>
                    <input
                      id="f-min"
                      {...FIELDS.addCoupon.minSpend}
                      value={form.minSpend}
                      onChange={(e) => setForm({ ...form, minSpend: e.target.value })}
                      placeholder="None, or $25"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="f-source" className={labelCls}>Source link</label>
                  <input
                    id="f-source"
                    {...FIELDS.addCoupon.sourceUrl}
                    type="url"
                    value={form.sourceUrl}
                    onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
                    placeholder="https://…"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="f-terms" className={labelCls}>Terms</label>
                  <textarea
                    id="f-terms"
                    {...FIELDS.addCoupon.terms}
                    value={form.terms}
                    onChange={(e) => setForm({ ...form, terms: e.target.value })}
                    rows={2}
                    placeholder="New users only, one per account…"
                    className={inputCls}
                  />
                </div>

                <details className="border-t border-[var(--border)] pt-3">
                  <summary className="press cursor-pointer py-1 text-[15px] font-semibold text-[var(--accent)]">
                    More details — category, region, status…
                  </summary>
                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="f-category" className={labelCls}>Category</label>
                        <input
                          id="f-category"
                          {...FIELDS.addCoupon.category}
                          value={form.category}
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                          list="category-suggestions"
                          className={inputCls}
                        />
                        <datalist id="category-suggestions">
                          {CATEGORY_SUGGESTIONS.map((c) => (
                            <option key={c} value={c} />
                          ))}
                        </datalist>
                      </div>
                      <div>
                        <label htmlFor="f-status" className={labelCls}>Status</label>
                        <select
                          id="f-status"
                          value={form.status}
                          onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
                          className={inputCls}
                        >
                          {(Object.keys(STATUS_LABEL) as Status[])
                            .filter((st) => st !== "expired")
                            .map((st) => (
                              <option key={st} value={st}>
                                {STATUS_LABEL[st]}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="f-region" className={labelCls}>Region</label>
                        <input
                          id="f-region"
                          {...FIELDS.addCoupon.region}
                          value={form.region}
                          onChange={(e) => setForm({ ...form, region: e.target.value })}
                          list="region-suggestions"
                          className={inputCls}
                        />
                        <datalist id="region-suggestions">
                          {REGION_SUGGESTIONS.map((r) => (
                            <option key={r} value={r} />
                          ))}
                        </datalist>
                      </div>
                      <div>
                        <label htmlFor="f-type" className={labelCls}>Type</label>
                        <select
                          id="f-type"
                          value={form.entryType}
                          onChange={(e) => setForm({ ...form, entryType: e.target.value as EntryType })}
                          className={inputCls}
                        >
                          {(Object.keys(TYPE_LABEL) as EntryType[]).map((t) => (
                            <option key={t} value={t}>
                              {TYPE_LABEL[t]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="f-priority" className={labelCls}>Priority</label>
                      <select
                        id="f-priority"
                        value={form.priority}
                        onChange={(e) => setForm({ ...form, priority: e.target.value as "normal" | "low" })}
                        className={inputCls}
                      >
                        <option value="normal">Normal</option>
                        <option value="low">Low (student / already have it)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="f-notes" className={labelCls}>Notes</label>
                      <textarea
                        id="f-notes"
                        {...FIELDS.addCoupon.notes}
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        rows={2}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </details>
              </div>
            </div>

            <div className="border-t border-[var(--border)] bg-[var(--surface)] p-4 pb-safe">
              {formError && (
                <p role="alert" className="mb-3 text-[15px] font-medium text-[var(--red)]">
                  {formError}
                </p>
              )}
              <button
                type="submit"
                disabled={save.isPending}
                className="press squircle-sm w-full bg-[var(--accent)] px-4 py-3.5 text-base font-semibold text-[var(--on-accent)] disabled:opacity-50"
              >
                {save.isPending ? "Saving…" : editing ? "Save changes" : "Save code"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

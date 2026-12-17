import { useEffect, useMemo, useRef, useState } from "react";
import { Moon, Plus, Sun, Undo2, X } from "lucide-react";
import {
  CATEGORIES,
  DEFAULT_SUBSCRIPTIONS,
  QUICK_CATALOG,
  formatIDR,
  toMonthlyIDR,
} from "./data/presets";
import WalletStack from "./components/WalletStack";
import CancelZone from "./components/CancelZone";
import BillingCalendar from "./components/BillingCalendar";

const STORAGE_KEY = "langganan_liquid_v4";

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.subscriptions)) {
        return {
          subscriptions: parsed.subscriptions,
          usdRate: Number(parsed.usdRate) || 16000,
          theme: parsed.theme === "dark" ? "dark" : "light",
        };
      }
    }
  } catch (err) {
    console.warn("Storage load error:", err);
  }
  return { subscriptions: DEFAULT_SUBSCRIPTIONS, usdRate: 16000, theme: "light" };
}

const EMPTY_FORM = {
  name: "",
  price: "",
  currency: "IDR",
  cycle: "monthly",
  dueDay: 10,
  category: "AI Tools",
  note: "",
};

export default function App() {
  const initial = useMemo(() => loadInitial(), []);
  const [subscriptions, setSubscriptions] = useState(initial.subscriptions);
  const [usdRate, setUsdRate] = useState(initial.usdRate);
  const [theme, setTheme] = useState(initial.theme);
  const [view, setView] = useState("wallet");
  const [focusedId, setFocusedId] = useState(initial.subscriptions[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [isHoveringDrop, setIsHoveringDrop] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deletedBackup, setDeletedBackup] = useState(null);
  const cancelZoneRef = useRef(null);
  const undoTimer = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ subscriptions, usdRate, theme }));
    } catch (err) {
      console.warn("Storage save error:", err);
    }
  }, [subscriptions, usdRate, theme]);

  useEffect(() => {
    if (!modalOpen) return undefined;
    function onKey(e) {
      if (e.key === "Escape") setModalOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  const activeSubs = useMemo(() => subscriptions.filter((s) => s.active), [subscriptions]);
  const pausedSubs = useMemo(() => subscriptions.filter((s) => !s.active), [subscriptions]);

  const filteredActiveSubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeSubs.filter((s) => {
      if (categoryFilter && s.category !== categoryFilter) return false;
      if (q && !`${s.name} ${s.category} ${s.note || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeSubs, searchQuery, categoryFilter]);

  const metrics = useMemo(() => {
    const monthly = activeSubs.reduce((s, sub) => s + toMonthlyIDR(sub, usdRate), 0);
    const today = new Date().getDate();
    const sorted = [...activeSubs].sort((a, b) => {
      const da = a.dueDay >= today ? a.dueDay - today : a.dueDay + 31 - today;
      const db = b.dueDay >= today ? b.dueDay - today : b.dueDay + 31 - today;
      return da - db;
    });
    return {
      monthly,
      yearly: monthly * 12,
      nextDue: sorted[0] || null,
    };
  }, [activeSubs, usdRate]);

  function getViewportPoint(event, info) {
    if (event?.changedTouches?.[0]) {
      return { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY };
    }
    if (typeof event?.clientX === "number" && typeof event?.clientY === "number") {
      return { x: event.clientX, y: event.clientY };
    }
    return {
      x: (info?.point?.x || 0) - window.scrollX,
      y: (info?.point?.y || 0) - window.scrollY,
    };
  }

  function isPointOverCancelZone(event, info) {
    const el = cancelZoneRef.current;
    if (!el) return false;
    const pt = getViewportPoint(event, info);
    const r = el.getBoundingClientRect();
    return pt.x >= r.left - 16 && pt.x <= r.right + 16 && pt.y >= r.top - 16 && pt.y <= r.bottom + 16;
  }

  function handleDragMove(event, info) {
    setIsHoveringDrop(isPointOverCancelZone(event, info));
  }

  function handleDragDrop(subId, event, info) {
    const inside = isPointOverCancelZone(event, info);
    setIsHoveringDrop(false);
    if (inside) {
      setSubscriptions((prev) => prev.map((s) => (s.id === subId ? { ...s, active: false } : s)));
    }
  }

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(sub) {
    setEditingId(sub.id);
    setForm({
      name: sub.name,
      price: String(sub.price),
      currency: sub.currency,
      cycle: sub.cycle || "monthly",
      dueDay: sub.dueDay,
      category: sub.category,
      note: sub.note || "",
    });
    setModalOpen(true);
  }

  function handleSaveModal(e) {
    e.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price) || 0;
    const dueDay = Math.min(31, Math.max(1, Number(form.dueDay) || 1));
    if (!name || price <= 0) return;

    if (editingId) {
      setSubscriptions((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? { ...s, ...form, name, price, dueDay, note: form.note.trim() }
            : s
        )
      );
    } else {
      const id = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      setSubscriptions((prev) => [
        {
          id,
          name,
          price,
          currency: form.currency,
          cycle: form.cycle,
          dueDay,
          category: form.category,
          note: form.note.trim(),
          active: true,
          iconKey: name.toLowerCase(),
        },
        ...prev,
      ]);
      setFocusedId(id);
    }
    setModalOpen(false);
  }

  function handleDeleteSub(id) {
    const target = subscriptions.find((s) => s.id === id);
    if (!target) return;
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
    setDeletedBackup(target);
    clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setDeletedBackup(null), 5000);
  }

  function handleUndoDelete() {
    if (!deletedBackup) return;
    setSubscriptions((prev) => [deletedBackup, ...prev]);
    setFocusedId(deletedBackup.id);
    setDeletedBackup(null);
  }

  function handleQuickAdd(item) {
    const id = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setSubscriptions((prev) => [{ ...item, id, active: true }, ...prev]);
    setFocusedId(id);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-lockup">
            <svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true">
              <rect width="64" height="64" rx="16" fill="#0F172A" />
              <rect x="12" y="16" width="40" height="10" rx="4" fill="#10B981" />
              <rect x="12" y="23" width="40" height="10" rx="4" fill="#38BDF8" />
              <rect x="12" y="30" width="40" height="18" rx="5" fill="#FFFFFF" />
            </svg>
            <span className="brand-name">
              langgan<span>AN</span>
            </span>
          </div>

          <nav className="segmented-nav" aria-label="Tampilan utama">
            <button
              type="button"
              className={`seg-btn ${view === "wallet" ? "is-active" : ""}`}
              onClick={() => setView("wallet")}
            >
              Dompet Kartu
            </button>
            <button
              type="button"
              className={`seg-btn ${view === "calendar" ? "is-active" : ""}`}
              onClick={() => setView("calendar")}
            >
              Kalender
            </button>
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn-theme"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label={theme === "dark" ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
              <span className="btn-theme-label">{theme === "dark" ? "Terang" : "Gelap"}</span>
            </button>
            <button type="button" className="btn-ink" onClick={openAddModal}>
              <Plus size={17} />
              <span>Tambah Kartu</span>
            </button>
          </div>
        </div>
      </header>

      <main className="workspace">
        <div className="mobile-nav" role="tablist" aria-label="Navigasi mobile">
          <button
            type="button"
            className={`seg-btn ${view === "wallet" ? "is-active" : ""}`}
            onClick={() => setView("wallet")}
          >
            Dompet Kartu
          </button>
          <button
            type="button"
            className={`seg-btn ${view === "calendar" ? "is-active" : ""}`}
            onClick={() => setView("calendar")}
          >
            Kalender
          </button>
        </div>

        <section className="summary-strip" aria-label="Ringkasan langganan">
          <div className="summary-pill-card">
            <span className="summary-label">Beban bulanan aktif</span>
            <strong className="summary-val mono">{formatIDR(metrics.monthly)}</strong>
            <span className="summary-sub">{activeSubs.length} kartu aktif di dompet</span>
          </div>

          <div className="summary-pill-card">
            <span className="summary-label">Proyeksi 1 tahun</span>
            <strong className="summary-val mono">{formatIDR(metrics.yearly)}</strong>
            <span className="summary-sub mono">Kurs $1 = {formatIDR(usdRate)}</span>
          </div>

          <div className="summary-pill-card">
            <span className="summary-label">Tagihan terdekat</span>
            <strong className="summary-val mono">
              {metrics.nextDue ? `Tgl ${metrics.nextDue.dueDay}` : "-"}
            </strong>
            <span className="summary-sub">
              {metrics.nextDue
                ? `${metrics.nextDue.name} (${formatIDR(toMonthlyIDR(metrics.nextDue, usdRate))})`
                : "Semua kartu di-stop"}
            </span>
          </div>
        </section>

        {view === "wallet" ? (
          <div className="wallet-stage">
            <WalletStack
              activeSubs={filteredActiveSubs}
              usdRate={usdRate}
              focusedId={focusedId}
              searchQuery={searchQuery}
              categoryFilter={categoryFilter}
              onSearchChange={setSearchQuery}
              onCategoryChange={setCategoryFilter}
              onFocusCard={setFocusedId}
              onDragMove={handleDragMove}
              onDragDrop={handleDragDrop}
              onSimulateStop={(id) =>
                setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, active: false } : s)))
              }
              onEditSub={openEditModal}
              onDeleteSub={handleDeleteSub}
              onOpenAdd={openAddModal}
            />

            <div className="right-rail">
              <CancelZone
                pausedSubs={pausedSubs}
                usdRate={usdRate}
                isHovering={isHoveringDrop}
                zoneRef={cancelZoneRef}
                onRestoreOne={(id) => {
                  setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, active: true } : s)));
                  setFocusedId(id);
                }}
                onRestoreAll={() =>
                  setSubscriptions((prev) => prev.map((s) => ({ ...s, active: true })))
                }
              />

              <section className="studio-card" aria-label="Kurs USD dan tambah cepat">
                <div className="kurs-head">
                  <label htmlFor="kurs-slider" className="kurs-label">
                    Simulasi kurs USD
                  </label>
                  <span className="kurs-val mono">$1 = {formatIDR(usdRate)}</span>
                </div>

                <input
                  id="kurs-slider"
                  type="range"
                  min="15000"
                  max="17500"
                  step="100"
                  value={usdRate}
                  onChange={(e) => setUsdRate(Number(e.target.value))}
                  className="kurs-slider"
                />

                <div className="kurs-chips">
                  {[15800, 16000, 16500].map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`kurs-chip mono ${usdRate === r ? "is-active" : ""}`}
                      onClick={() => setUsdRate(r)}
                    >
                      {(r / 1000).toFixed(1)}k
                    </button>
                  ))}
                </div>

                <div className="quick-divider">Tambah cepat ke dompet</div>
                <div className="quick-chips">
                  {QUICK_CATALOG.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      className="quick-chip"
                      onClick={() => handleQuickAdd(item)}
                    >
                      <Plus size={13} />
                      <span>{item.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </div>
        ) : (
          <BillingCalendar activeSubs={activeSubs} usdRate={usdRate} />
        )}
      </main>

      {deletedBackup && (
        <div className="undo-toast" role="status">
          <span>{deletedBackup.name} dihapus</span>
          <button type="button" className="btn-undo" onClick={handleUndoDelete}>
            <Undo2 size={14} />
            <span>Urungkan</span>
          </button>
        </div>
      )}

      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-head">
              <h2 id="modal-title" className="section-title">
                {editingId ? "Edit Kartu Langganan" : "Tambah Kartu Baru"}
              </h2>
              <button type="button" className="btn-close" onClick={() => setModalOpen(false)} aria-label="Tutup">
                <X size={17} />
              </button>
            </div>

            <form className="modal-form" onSubmit={handleSaveModal}>
              <div>
                <label htmlFor="card-name" className="field-label">
                  Nama layanan
                </label>
                <input
                  id="card-name"
                  type="text"
                  required
                  className="field-input"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Mis. Claude Pro"
                />
              </div>

              <div className="form-2col">
                <div>
                  <label htmlFor="card-price" className="field-label">
                    Harga
                  </label>
                  <input
                    id="card-price"
                    type="number"
                    min="1"
                    step="any"
                    required
                    className="field-input mono"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="20"
                  />
                </div>
                <div>
                  <label htmlFor="card-curr" className="field-label">
                    Mata uang
                  </label>
                  <select
                    id="card-curr"
                    className="field-input"
                    value={form.currency}
                    onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                  >
                    <option value="IDR">IDR</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>

              <div className="form-2col">
                <div>
                  <label htmlFor="card-cycle" className="field-label">
                    Siklus bayar
                  </label>
                  <select
                    id="card-cycle"
                    className="field-input"
                    value={form.cycle}
                    onChange={(e) => setForm((f) => ({ ...f, cycle: e.target.value }))}
                  >
                    <option value="monthly">Bulanan</option>
                    <option value="yearly">Tahunan</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="card-due" className="field-label">
                    Tanggal tagih (1-31)
                  </label>
                  <input
                    id="card-due"
                    type="number"
                    min="1"
                    max="31"
                    required
                    className="field-input mono"
                    value={form.dueDay}
                    onChange={(e) => setForm((f) => ({ ...f, dueDay: Number(e.target.value) || 1 }))}
                  />
                </div>
              </div>

              <div className="form-2col">
                <div>
                  <label htmlFor="card-cat" className="field-label">
                    Kategori
                  </label>
                  <select
                    id="card-cat"
                    className="field-input"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="card-note" className="field-label">
                    Metode / Catatan
                  </label>
                  <input
                    id="card-note"
                    type="text"
                    className="field-input"
                    value={form.note}
                    onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                    placeholder="GoPay / Visa"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-ink">
                  {editingId ? "Simpan Perubahan" : "Tambahkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

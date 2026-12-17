import { useState } from "react";
import { motion } from "framer-motion";
import { GripHorizontal, PauseCircle, Pencil, RotateCw, Search, Trash2 } from "lucide-react";
import { CATEGORIES, formatIDR, getCardTheme, toMonthlyIDR } from "../data/presets";
import BrandMark from "./BrandMark";

export default function WalletStack({
  activeSubs,
  usdRate,
  focusedId,
  searchQuery,
  categoryFilter,
  onSearchChange,
  onCategoryChange,
  onFocusCard,
  onDragMove,
  onDragDrop,
  onSimulateStop,
  onEditSub,
  onDeleteSub,
  onOpenAdd,
}) {
  const [flippedId, setFlippedId] = useState(null);
  const [glare, setGlare] = useState({ id: null, x: 24, y: 18 });

  function handlePointerMove(subId, e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setGlare({ id: subId, x, y });
  }

  return (
    <section className="wallet-section" aria-label="Dompet kartu liquid glass">
      <div className="wallet-head">
        <div>
          <h2 className="section-title">Dompet Liquid Glass</h2>
          <p className="section-sub">Cari, filter, tambah, edit, hapus, flip, atau seret kartu ke Zona Stop.</p>
        </div>
        <div className="wallet-head-actions">
          <span className="count-pill mono">{activeSubs.length} kartu</span>
          <button type="button" className="btn-ink btn-add-inline" onClick={onOpenAdd}>
            + Tambah
          </button>
        </div>
      </div>

      {/* CRUD Search & Category Filter */}
      <div className="crud-toolbar">
        <div className="search-box">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            className="search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari langganan..."
            aria-label="Cari langganan"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter kategori">
          <button
            type="button"
            className={`filter-pill ${!categoryFilter ? "is-active" : ""}`}
            onClick={() => onCategoryChange(null)}
          >
            Semua
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${categoryFilter === cat ? "is-active" : ""}`}
              onClick={() => onCategoryChange(categoryFilter === cat ? null : cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {activeSubs.length === 0 ? (
        <div className="wallet-empty-inner">
          <p className="wallet-empty-title">Tidak ada kartu yang cocok</p>
          <p className="wallet-empty-sub">Coba ubah filter pencarian, aktifkan kartu dari Zona Stop, atau tambah kartu baru.</p>
        </div>
      ) : (
        <div className="wallet-stack">
          {activeSubs.map((sub, idx) => {
            const theme = getCardTheme(sub.iconKey, sub.name);
            const isFocused = focusedId === sub.id || (!focusedId && idx === 0);
            const isFlipped = flippedId === sub.id;
            const monthlyIdr = toMonthlyIDR(sub, usdRate);
            const glareX = glare.id === sub.id ? glare.x : 22;
            const glareY = glare.id === sub.id ? glare.y : 16;

            return (
              <motion.div
                key={sub.id}
                layout
                drag
                dragSnapToOrigin
                dragElastic={0.18}
                dragMomentum={false}
                whileDrag={{ scale: 1.03, rotate: -1.5, zIndex: 80 }}
                whileHover={{ y: isFocused ? -3 : -8 }}
                onDrag={(event, info) => onDragMove(event, info)}
                onDragEnd={(event, info) => onDragDrop(sub.id, event, info)}
                onPointerMove={(e) => handlePointerMove(sub.id, e)}
                onPointerLeave={() => setGlare({ id: null, x: 22, y: 16 })}
                onClick={() => onFocusCard(sub.id)}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className={`wallet-pass-wrapper ${isFocused ? "is-focused" : "is-stacked"}`}
                style={{ zIndex: isFocused ? 20 : idx + 1 }}
              >
                <motion.div
                  className="wallet-pass-3d"
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                >
                  {/* FRONT CLEAR LIQUID GLASS FACE */}
                  <div
                    className="wallet-pass-face wallet-pass-front"
                    style={{ "--brand-accent": theme.accent }}
                  >
                    <span
                      className="liquid-sheen"
                      aria-hidden="true"
                      style={{
                        background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 32%, transparent 62%)`,
                      }}
                    />

                    <div className="pass-top">
                      <div className="pass-brand">
                        <span
                          className="pass-brand-solid"
                          style={{ backgroundColor: theme.brandBg, color: theme.brandInk }}
                        >
                          <BrandMark iconKey={sub.iconKey} name={sub.name} color={theme.brandInk} size={23} />
                        </span>
                        <div>
                          <div className="pass-name">{sub.name}</div>
                          <div className="pass-cat">
                            {sub.category} • Tgl {sub.dueDay} • {sub.cycle === "yearly" ? "Tahunan" : "Bulanan"}
                          </div>
                        </div>
                      </div>

                      <div className="pass-top-right">
                        <span className="pass-drag-cue" aria-hidden="true">
                          <GripHorizontal size={16} />
                        </span>
                        <span className="pass-cycle-tag mono">
                          {sub.cycle === "yearly" ? "TAHUNAN" : "BULANAN"}
                        </span>
                      </div>
                    </div>

                    <div className="pass-bottom">
                      <div>
                        <div className="pass-amount mono">{formatIDR(monthlyIdr)}</div>
                        <div className="pass-cycle mono">
                          {sub.currency === "USD"
                            ? `$${sub.price}/${sub.cycle === "yearly" ? "thn" : "bln"}`
                            : `${formatIDR(sub.price)}/${sub.cycle === "yearly" ? "thn" : "bln"}`}
                        </div>
                      </div>

                      {isFocused && !isFlipped && (
                        <div className="pass-quick-actions">
                          <button
                            type="button"
                            className="pass-action-icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditSub(sub);
                            }}
                            aria-label={`Edit ${sub.name}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="pass-action-icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteSub(sub.id);
                            }}
                            aria-label={`Hapus ${sub.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="pass-action-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFlippedId(sub.id);
                            }}
                            aria-label={`Flip kartu ${sub.name}`}
                          >
                            <RotateCw size={14} />
                            <span>Flip</span>
                          </button>
                          <button
                            type="button"
                            className="pass-action-btn is-stop"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSimulateStop(sub.id);
                            }}
                          >
                            <PauseCircle size={14} />
                            <span>Stop</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* BACK CLEAR LIQUID GLASS FACE */}
                  {isFlipped && (
                    <div
                      className="wallet-pass-face wallet-pass-back"
                      style={{ "--brand-accent": theme.accent }}
                    >
                      <div className="pass-back-head">
                        <span className="pass-back-title mono">DETAIL • {sub.name.toUpperCase()}</span>
                        <button
                          type="button"
                          className="pass-action-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFlippedId(null);
                          }}
                          aria-label="Tutup detail kartu"
                        >
                          <RotateCw size={14} />
                          <span>Tutup</span>
                        </button>
                      </div>

                      <div className="pass-back-grid mono">
                        <div>
                          <span className="pass-back-label">Metode / Catatan</span>
                          <strong>{sub.note || "Belum diisi"}</strong>
                        </div>
                        <div>
                          <span className="pass-back-label">Biaya / tahun</span>
                          <strong>{formatIDR(monthlyIdr * 12)}</strong>
                        </div>
                      </div>

                      <div className="pass-back-actions">
                        <button
                          type="button"
                          className="pass-action-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditSub(sub);
                          }}
                        >
                          <Pencil size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="pass-action-btn is-stop"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSub(sub.id);
                          }}
                        >
                          <Trash2 size={14} />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}

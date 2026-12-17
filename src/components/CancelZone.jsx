import { motion } from "framer-motion";
import { RotateCcw, Scissors } from "lucide-react";
import { formatIDR, getCardTheme, toMonthlyIDR } from "../data/presets";
import BrandMark from "./BrandMark";

export default function CancelZone({
  pausedSubs,
  usdRate,
  isHovering,
  zoneRef,
  onRestoreOne,
  onRestoreAll,
}) {
  const yearlySaved = pausedSubs.reduce((s, sub) => s + toMonthlyIDR(sub, usdRate) * 12, 0);
  const coffeeCount = Math.round(yearlySaved / 25000);

  return (
    <motion.section
      ref={zoneRef}
      animate={{ scale: isHovering ? 1.02 : 1 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`cancel-zone ${isHovering ? "is-hovering" : ""} ${pausedSubs.length > 0 ? "has-saved" : ""}`}
      aria-label="Zona simulasi berhenti langganan"
    >
      <div className="cancel-zone-head">
        <div className="cancel-zone-title-wrap">
          <span className="cancel-zone-icon" aria-hidden="true">
            <Scissors size={17} />
          </span>
          <div>
            <h2 className="section-title">Zona Simulasi Stop</h2>
            <p className="section-sub">Seret kartu ke sini untuk cek potensi hemat setahun.</p>
          </div>
        </div>
        {pausedSubs.length > 0 && (
          <button type="button" className="btn-restore-all" onClick={onRestoreAll}>
            <RotateCcw size={13} />
            <span>Kembalikan</span>
          </button>
        )}
      </div>

      {pausedSubs.length === 0 ? (
        <div className="cancel-drop-hint">
          <span>Lepas kartu langganan di sini</span>
          <small>Kartu tidak terhapus, cuma disimulasi berhenti</small>
        </div>
      ) : (
        <>
          <div className="savings-readout">
            <span className="savings-label">Potensi hemat per tahun</span>
            <strong className="savings-amount mono">{formatIDR(yearlySaved)}</strong>
            <span className="savings-sub">Setara ~{coffeeCount} gelas kopi susu kekinian</span>
          </div>

          <ul className="paused-cards-list">
            {pausedSubs.map((sub) => {
              const theme = getCardTheme(sub.iconKey, sub.name);
              return (
                <li key={sub.id} className="paused-mini-card">
                  <div className="paused-mini-left">
                    <span className="paused-mini-badge" style={{ backgroundColor: theme.brandBg, color: theme.brandInk }}>
                      <BrandMark iconKey={sub.iconKey} name={sub.name} color={theme.brandInk} size={18} />
                    </span>
                    <div>
                      <div className="paused-mini-name">{sub.name}</div>
                      <div className="paused-mini-val mono">+{formatIDR(toMonthlyIDR(sub, usdRate) * 12)}/thn</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-restore-one"
                    onClick={() => onRestoreOne(sub.id)}
                  >
                    Aktifkan
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </motion.section>
  );
}

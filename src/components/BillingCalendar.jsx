import { useState } from "react";
import { formatIDR, getCardTheme, toMonthlyIDR } from "../data/presets";
import BrandMark from "./BrandMark";

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export default function BillingCalendar({ activeSubs, usdRate }) {
  const [selectedDay, setSelectedDay] = useState(activeSubs[0]?.dueDay || 1);

  const map = new Map();
  for (const sub of activeSubs) {
    const d = Math.min(31, Math.max(1, Number(sub.dueDay) || 1));
    if (!map.has(d)) map.set(d, []);
    map.get(d).push(sub);
  }

  const dayList = map.get(selectedDay) || [];
  const dayTotal = dayList.reduce((s, sub) => s + toMonthlyIDR(sub, usdRate), 0);

  return (
    <section className="calendar-grid-layout" aria-label="Kalender tanggal tagihan">
      <div className="studio-card">
        <h2 className="section-title">Kalender Tagihan</h2>
        <p className="section-sub">Klik tanggal bertitik warna untuk cek kartu yang jatuh tempo.</p>

        <div className="cal-days">
          {DAYS.map((day) => {
            const list = map.get(day) || [];
            return (
              <button
                key={day}
                type="button"
                className={`cal-cell ${list.length > 0 ? "has-due" : ""} ${selectedDay === day ? "is-selected" : ""}`}
                onClick={() => setSelectedDay(day)}
              >
                <span className="mono">{day}</span>
                {list.length > 0 && (
                  <span className="cal-dots" aria-hidden="true">
                    {list.slice(0, 3).map((sub) => (
                      <span
                        key={sub.id}
                        className="cal-dot"
                        style={{ backgroundColor: getCardTheme(sub.iconKey, sub.name).accent }}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <aside className="studio-card">
        <div className="cal-detail-head">
          <span className="cal-kicker mono">TANGGAL {selectedDay}</span>
          <strong className="cal-total mono">{formatIDR(dayTotal)}</strong>
        </div>

        {dayList.length === 0 ? (
          <p className="cal-empty">Tidak ada tagihan aktif di tanggal {selectedDay}.</p>
        ) : (
          <ul className="cal-list">
            {dayList.map((sub) => {
              const theme = getCardTheme(sub.iconKey, sub.name);
              return (
                <li key={sub.id} className="cal-item">
                  <span className="paused-mini-badge" style={{ backgroundColor: theme.brandBg, color: theme.brandInk }}>
                    <BrandMark iconKey={sub.iconKey} name={sub.name} color={theme.brandInk} size={18} />
                  </span>
                  <div className="cal-item-info">
                    <div className="paused-mini-name">{sub.name}</div>
                    <div className="cal-item-cat">{sub.category}</div>
                  </div>
                  <span className="mono cal-item-price">{formatIDR(toMonthlyIDR(sub, usdRate))}</span>
                </li>
              );
            })}
          </ul>
        )}
      </aside>
    </section>
  );
}

export default function BrandMark({ iconKey = "", name = "", color = "currentColor", size = 28 }) {
  const k = `${iconKey} ${name}`.toLowerCase();

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {k.includes("chatgpt") || k.includes("openai") ? (
        <g stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="16,4 26,9.8 26,22.2 16,28 6,22.2 6,9.8" />
          <circle cx="16" cy="16" r="4" fill={color} stroke="none" />
        </g>
      ) : k.includes("netflix") ? (
        <path d="M9 26V6h4l6 12.5V6h4v20h-4l-6-12.5V26H9z" fill={color} />
      ) : k.includes("spotify") ? (
        <g stroke={color} strokeWidth="2.4" strokeLinecap="round">
          <path d="M7 11.5c5.8-2 12.5-1.5 18 1" />
          <path d="M8.5 16.5c4.8-1.5 10.2-1.1 14.8.8" />
          <path d="M10.5 21.5c3.5-1 7.6-.7 11 .6" />
        </g>
      ) : k.includes("youtube") ? (
        <g>
          <rect x="4" y="7" width="24" height="18" rx="5" stroke={color} strokeWidth="2.2" />
          <polygon points="14,12 21,16 14,20" fill={color} />
        </g>
      ) : k.includes("vps") || k.includes("cloud") ? (
        <g stroke={color} strokeWidth="2.2">
          <rect x="5" y="7" width="22" height="7" rx="2.5" />
          <rect x="5" y="18" width="22" height="7" rx="2.5" />
          <circle cx="10" cy="10.5" r="1.2" fill={color} stroke="none" />
          <circle cx="10" cy="21.5" r="1.2" fill={color} stroke="none" />
        </g>
      ) : k.includes("icloud") ? (
        <path
          d="M9 23h14a5 5 0 0 0 .5-10 6.8 6.8 0 0 0-13.2-1.6A4.8 4.8 0 0 0 9 23z"
          stroke={color}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      ) : (
        <text x="16" y="22" textAnchor="middle" fill={color} fontSize="18" fontWeight="800" fontFamily="Outfit, sans-serif">
          {(name || "L").trim().charAt(0).toUpperCase()}
        </text>
      )}
    </svg>
  );
}

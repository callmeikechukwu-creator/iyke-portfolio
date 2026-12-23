import styles from "./DraftingSculpture.module.css";

export default function DraftingSculpture() {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 620 500"
      role="img"
      aria-labelledby="sculpture-title sculpture-description"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="sculpture-title">A study in paper, structure and form</title>
      <desc id="sculpture-description">
        Layered ivory sheets fold and rise around a vermilion plane, suggesting
        a work in progress.
      </desc>
      <defs>
        <linearGradient id="sheet-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFEFA" />
          <stop offset="1" stopColor="#E6E0D5" />
        </linearGradient>
        <linearGradient id="sheet-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#D8D0C2" />
          <stop offset="1" stopColor="#BEB5A7" />
        </linearGradient>
        <linearGradient id="red-plane" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E45A4D" />
          <stop offset="1" stopColor="#B82E25" />
        </linearGradient>
        <filter id="paper-shadow" x="-30%" y="-30%" width="160%" height="180%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="12" />
          <feOffset dy="14" />
          <feComponentTransfer>
            <feFuncA type="linear" slope=".18" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <ellipse cx="316" cy="414" rx="208" ry="30" fill="#332C22" opacity=".10" />

      <g className={styles.backSheet} filter="url(#paper-shadow)">
        <path d="M102 282 305 112 519 227 313 393Z" fill="#D9D2C7" />
        <path d="m102 282 203-170 3 29-176 151Z" fill="#F7F4ED" />
        <path d="m305 112 214 115-31 12-180-96Z" fill="#C8C0B4" />
      </g>

      <g className={styles.redSheet} filter="url(#paper-shadow)">
        <path d="m182 295 154-172 151 81-156 175Z" fill="url(#red-plane)" />
        <path d="m182 295 154-172 8 18-143 159Z" fill="#F07869" opacity=".72" />
        <path d="m336 123 151 81-16 9-135-72Z" fill="#9F2821" opacity=".8" />
      </g>

      <g className={styles.frontSheet} filter="url(#paper-shadow)">
        <path d="m116 330 206-173 187 101-205 174Z" fill="url(#sheet-front)" />
        <path d="m116 330 206-173 8 20-185 155Z" fill="#FFFDF8" />
        <path d="m322 157 187 101-28 10-151-81Z" fill="#D0C8BB" />
        <path d="m116 330 188 102v-25L116 309Z" fill="url(#sheet-side)" />
        <path d="m304 432 205-174v26L304 457Z" fill="#C9C0B3" />
      </g>

      <g className={styles.fold} filter="url(#paper-shadow)">
        <path d="m304 157 84-72 118 64-84 72Z" fill="#FBF9F3" />
        <path d="m304 157 84-72v85l-84 72Z" fill="#E4DED3" />
        <path d="m388 85 118 64-84 72-118-64Z" fill="#F4F0E8" />
        <path d="m388 85 118 64-84 72" fill="none" stroke="#BFB6A8" strokeWidth="1.5" />
      </g>

      <g className={styles.annotation} fill="none" stroke="#8C887F" strokeWidth="1.2">
        <path d="M83 155h82M83 155v18M506 342h46M552 342v-18" opacity=".7" />
        <path d="M90 188h22m-11-11v22M527 112h22m-11-11v22" opacity=".45" />
      </g>
      <circle cx="510" cy="115" r="5" fill="#D63A2F" />
      <circle cx="106" cy="188" r="3" fill="#E8A020" />
    </svg>
  );
}

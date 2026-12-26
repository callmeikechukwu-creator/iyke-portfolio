import styles from "./DraftingSculpture.module.css";

export default function DraftingSculpture() {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 620 500"
      role="img"
      aria-labelledby="maintenance-art-title maintenance-art-description"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="maintenance-art-title">Website maintenance in progress</title>
      <desc id="maintenance-art-description">
        A browser window, warning symbol, wrench and turning gears represent
        work being carried out behind the scenes.
      </desc>
      <defs>
        <linearGradient id="maintenance-window" x1="150" y1="110" x2="480" y2="420" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#E6E1D8" />
        </linearGradient>
        <linearGradient id="maintenance-alert" x1="310" y1="210" x2="450" y2="400" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F06456" />
          <stop offset=".58" stopColor="#D63A2F" />
          <stop offset="1" stopColor="#B82D25" />
        </linearGradient>
        <linearGradient id="maintenance-metal" x1="390" y1="240" x2="510" y2="420" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFDF8" />
          <stop offset=".42" stopColor="#C9C5BE" />
          <stop offset=".72" stopColor="#918C84" />
          <stop offset="1" stopColor="#EAE6DE" />
        </linearGradient>
        <filter id="maintenance-shadow" x="40" y="30" width="550" height="460" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
          <feGaussianBlur in="SourceAlpha" stdDeviation="12" />
          <feOffset dy="12" />
          <feComponentTransfer><feFuncA type="linear" slope=".16" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <clipPath id="maintenance-window-clip">
          <rect x="88" y="172" width="348" height="270" rx="27" />
        </clipPath>
      </defs>

      <ellipse cx="316" cy="448" rx="220" ry="25" fill="#332C22" opacity=".09" />

      <g className={styles.gearLarge}>
        <path d="M385 62 405 67 420 52 444 66 439 87 454 102 475 97 489 122 474 137 480 157 500 169 490 196 469 196 458 215 463 236 439 250 424 235 404 241 392 260 365 250 365 229 347 218 326 224 312 200 327 185 321 165 302 153 312 127 333 127 344 109 339 88 363 74 378 89Z" fill="#A9A7A3" stroke="#8D8983" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="394" cy="158" r="43" fill="#F0EDE6" stroke="#8D8983" strokeWidth="14" />
      </g>

      <g className={styles.gearSmall}>
        <path d="M510 226 523 230 534 220 550 230 547 244 557 254 571 251 580 269 570 279 574 293 587 301 580 319 565 319 557 331 560 345 544 355 534 345 520 349 512 362 494 355 494 340 482 332 468 335 459 319 469 308 465 294 452 286 459 268 474 268 482 256 479 242 495 233 505 243Z" fill="#B8B5AF" stroke="#938E86" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="519" cy="293" r="25" fill="#F0EDE6" stroke="#938E86" strokeWidth="11" />
      </g>

      <g className={styles.browser} filter="url(#maintenance-shadow)">
        <rect x="78" y="164" width="365" height="286" rx="29" fill="url(#maintenance-window)" stroke="#45433F" strokeWidth="8" />
        <g clipPath="url(#maintenance-window-clip)">
          <path d="M88 193a19 19 0 0 1 19-19h310a19 19 0 0 1 19 19v37H88z" fill="#B8B6B2" />
          <path d="M88 231h348" stroke="#45433F" strokeWidth="7" />
          <circle cx="121" cy="201" r="7" fill="#FFFDF8" />
          <circle cx="147" cy="201" r="7" fill="#FFFDF8" />
          <circle cx="173" cy="201" r="7" fill="#FFFDF8" />
          <g className={styles.browserLines} fill="#B9B7B2">
            <rect x="121" y="270" width="116" height="12" rx="6" />
            <rect x="121" y="296" width="91" height="12" rx="6" />
            <rect x="121" y="345" width="77" height="12" rx="6" />
            <rect x="121" y="371" width="61" height="12" rx="6" />
            <rect x="121" y="410" width="89" height="12" rx="6" />
          </g>
        </g>
      </g>

      <g className={styles.warning} filter="url(#maintenance-shadow)">
        <path d="M310 216c12-21 42-21 54 0l111 193c13 23-4 52-31 52H230c-27 0-44-29-31-52z" fill="url(#maintenance-alert)" />
        <path d="M337 250v88" stroke="#FFFDF8" strokeWidth="18" strokeLinecap="round" />
        <circle cx="337" cy="370" r="10" fill="#FFFDF8" />
      </g>

      <g className={styles.wrench} filter="url(#maintenance-shadow)">
        <g className={styles.wrenchMotion}>
        <path d="M289 257c-8-25 4-50 26-60 17-8 37-4 50 9l-34 34 24 24 34-34c13 25 5 56-18 71-17 11-38 10-54-2l-82 82a20 20 0 0 1-28-28l82-82Z" fill="#C9C6C0" stroke="#625F5A" strokeWidth="8" strokeLinejoin="round" />
        <path d="m213 360 84-84" stroke="#FFFDF8" strokeWidth="8" strokeLinecap="round" opacity=".7" />
        <path d="m192 382 22-22" stroke="#8E8982" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

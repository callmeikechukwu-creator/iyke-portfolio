import type { CSSProperties, Ref } from "react";

export const BLADES = [
  ["332.60,256.00 474.59,310.50 398.13,421.99 320.47,336.84", "#468ce1"],
  ["303.76,315.88 349.68,460.88 214.84,470.61 232.99,356.81", "#5797e4"],
  ["238.96,330.67 154.23,456.98 62.55,357.63 162.84,300.87", "#68a2e8"],
  ["186.99,289.23 35.41,301.74 55.93,168.12 162.84,211.13", "#79aeeb"],
  ["186.99,222.77 82.71,112.06 199.97,44.78 232.99,155.19", "#8ab9ef"],
  ["238.96,181.33 260.49,30.76 386.20,80.50 320.47,175.16", "#9bc5f2"],
  ["303.76,196.12 434.90,119.08 474.39,248.37 359.40,256.00", "#acd0f6"],
] as const;

export const bladeStyle = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Aperture({ ref }: { ref?: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox="0 0 512 512" aria-hidden="true" focusable="false">
      {BLADES.map(([points, fill], i) => (
        <polygon key={fill} points={points} fill={fill} style={bladeStyle(i)} />
      ))}
      <circle cx="256" cy="256" r="47.49" fill="#e6f0fc" />
    </svg>
  );
}

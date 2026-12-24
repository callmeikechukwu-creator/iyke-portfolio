import s from "./Socials.module.css";

const links = [
  { label: "GitHub", href: "https://github.com/thecreativeiyke", icon: "M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.200-1.100-1.500-1.100-1.500-.9-.600.1-.600.1-.600 1 .1 1.500 1 1.500 1 .9 1.500 2.300 1.100 2.900.800.1-.600.300-1.100.6-1.300-2.200-.300-4.600-1.100-4.600-4.900 0-1.100.400-2 1-2.700-.1-.300-.400-1.300.1-2.700 0 0 .800-.300 2.700 1a9.400 9.400 0 0 1 5 0c1.900-1.300 2.700-1 2.700-1 .500 1.400.200 2.400.1 2.700.600.700 1 1.600 1 2.700 0 3.800-2.300 4.700-4.600 4.900.4.300.7.900.7 1.900V21c0 .3.200.6.700.5A10 10 0 0 0 12 2z" },
  { label: "X", href: "https://x.com/AlaetoIkechukwu", icon: "M17.800 3h3.100l-6.700 7.700L22 21h-6.200l-4.800-6.300L5.400 21H2.300l7.200-8.200L2 3h6.300l4.400 5.800zm-1.100 16.200h1.700L7.400 4.700H5.600z" },
];

export default function Socials() {
  return (
    <nav className={s.row} aria-label="Find me elsewhere">
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noreferrer" aria-label={l.label}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={l.icon} /></svg>
        </a>
      ))}
    </nav>
  );
}

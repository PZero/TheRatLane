export default function Logo({ big, light }) {
  return (
    <div className={`logo ${big ? 'logo-big' : ''} ${light ? 'logo-light' : ''}`} aria-label="The Rat Lane">
      <span className="logo-the">The</span>
      <span className="logo-rat">Rat</span>
      <span className="logo-race">Race</span>
      <span className="logo-lane">Lane</span>
    </div>
  );
}

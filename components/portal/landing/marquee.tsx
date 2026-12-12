type MarqueeProps = {
  items: string[];
};

export function Marquee({ items }: MarqueeProps) {
  if (items.length === 0) return null;

  return (
    <section className="motion-marquee" aria-label="Training programmes">
      <div className="motion-marquee-track">
        {[false, true].map((decorative) => (
          <ul
            key={String(decorative)}
            className="motion-marquee-group"
            aria-hidden={decorative || undefined}
          >
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

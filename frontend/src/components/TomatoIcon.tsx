const BODY_PATH =
  "M16 9.5c-2.6-1.6-5.6-1.7-8-.4C4.9 10.8 3 14 3 17.8 3 24.5 8.6 29 16 29s13-4.5 13-11.200c0-3.8-1.9-7-5-8.7-2.4-1.3-5.4-1.2-8 .4Z";

const LEAF_PATH =
  "M15 8.200C14.9 6 14.3 4.5 13.2 3.300l2.2-1.300c1.2 1.5 1.8 3.5 1.8 5.9 2.2-1.3 4.7-1.5 7.3-.4-1.5 1.7-3.2 2.7-5.2 2.9 1.1 1.1 1.7 2.5 1.7 4.3-2.1-.5-3.7-1.6-4.9-3.3-1.2 1.7-2.8 2.8-4.9 3.3 0-1.8.6-3.2 1.7-4.3-2-.2-3.7-1.2-5.2-2.9 2.6-1.1 5.1-.9 7.3.7Z";

export const TomatoIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <path
      className="fill-tomato"
      d={BODY_PATH}
    />
    <path
      d="M7.2 17.500c.1-2.3 1.2-4.2 2.9-5.2"
      fill="none"
      stroke="#fff"
      strokeOpacity=".65"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      className="fill-leaf"
      d={LEAF_PATH}
    />
  </svg>
);

// Only the green top, placed over round photos so they look like a tomato.
export const TomatoLeaf = ({ className }: { className?: string }) => (
  <svg viewBox="8 1.5 17 13" className={className} aria-hidden="true">
    <path className="fill-leaf" d={LEAF_PATH} />
  </svg>
);

// The icon's body, stretched to fill whatever it is applied to.
const tomatoMask = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 8.1 26 20.9" preserveAspectRatio="none"><path d="${BODY_PATH}"/></svg>`,
)}")`;
const tomatoShape = { maskImage: tomatoMask, maskSize: "100% 100%", maskRepeat: "no-repeat" };

// A photo cut into the shape of a tomato, with a coloured rim and a leaf.
export const TomatoPhoto = ({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) => (
  <div className={`relative drop-shadow-lg ${className}`}>
    <div className="h-full w-full bg-tomato p-[5px]" style={tomatoShape}>
      <div className="h-full w-full overflow-hidden bg-surface-strong" style={tomatoShape}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-110"
        />
      </div>
    </div>
    <TomatoLeaf className="absolute -top-7 left-1/2 w-20 -translate-x-1/2 transition-transform duration-300 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-12" />
  </div>
);

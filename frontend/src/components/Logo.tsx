import { assets } from "../assets/assets";

// The logo file is one solid colour, so it is used as a mask and the theme
// supplies the colour through a bg-* class.
const Logo = ({ className = "" }: { className?: string }) => (
  <span
    role="img"
    aria-label="Tomato"
    className={`block aspect-[173/34] ${className}`}
    style={{
      maskImage: `url("${assets.logo}")`,
      maskSize: "contain",
      maskRepeat: "no-repeat",
      maskPosition: "center",
    }}
  />
);

export default Logo;

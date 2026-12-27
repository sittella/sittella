import type { FC, SVGAttributes } from "react";

// Sittella Dive, from media/brand/logos/light/mark.svg. The body follows the
// host color so it also works on the inverted sign-in tile.
export const SittellaIcon: FC<SVGAttributes<SVGElement>> = (props) => {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g transform="translate(0 4)" fill="currentColor">
        <path
          d="M8 47Q31 57 66 55C87 54 103 60 104 80L120 97 95 93C68 110 23 100 8 47ZM81.2 76a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0 -11.6 0Z"
          fillRule="evenodd"
        />
        <path d="M20 11C46 34 76 14 80 55C54 48 30 52 20 11Z" />
        <path
          d="M25 31C45 50 68 38 80 55C59 55 41 73 25 31Z"
          fill="var(--st-brand-wing)"
        />
      </g>
    </svg>
  );
};

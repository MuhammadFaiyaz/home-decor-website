const props = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const MenuIcon = ({ className = "size-6" }) => (
  <svg {...props} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);

export const CloseIcon = ({ className = "size-6" }) => (
  <svg {...props} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>
);

export const SearchIcon = ({ className = "size-5" }) => (
  <svg {...props} strokeWidth={2.2} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

export const CartIcon = ({ className = "size-6" }) => (
  <svg {...props} className={className}>
    <path d="M3 4h2l2.4 11h10l2-8H6" />
    <circle cx="9" cy="19.5" r="1.4" />
    <circle cx="17" cy="19.5" r="1.4" />
  </svg>
);
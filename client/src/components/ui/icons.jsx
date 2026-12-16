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
    <path d="M2.5 3.5h2.2l2.1 10.2a1.8 1.8 0 0 0 1.8 1.4h8.1a1.8 1.8 0 0 0 1.7-1.3l1.7-6.2H6" />
    <path d="M9 9.2h9.2M9.8 12h7.6" />
    <circle cx="9.5" cy="19.2" r="1.3" />
    <circle cx="17" cy="19.2" r="1.3" />
  </svg>
);

export const BagIcon = ({ className = "size-6", ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
    className={className}
  >
    <path d="M4 10h16l-1.5 9h-13L4 10z" />
    <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" />
  </svg>
);

export const HomeIcon = ({ className = "size-6" }) => (
  <svg {...props} className={className}>
    <path d="M3 11l9-7.5 9 7.5" />
    <path d="M5.5 9.5V20h13V9.5" />
    <path d="M10 20v-5.5h4V20" />
  </svg>
);

export const GridIcon = ({ className = "size-6" }) => (
  <svg {...props} className={className}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
  </svg>
);

export const UserIcon = ({ className = "size-6" }) => (
  <svg {...props} className={className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </svg>
);

export const TruckIcon = ({ className = "size-6" }) => (
  <svg {...props} className={className}>
    <path d="M2.5 6.5h11v9h-11z" />
    <path d="M13.5 9.5h4l3 3v3h-7z" />
    <circle cx="7" cy="17.5" r="1.6" />
    <circle cx="17" cy="17.5" r="1.6" />
  </svg>
);
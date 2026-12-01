import { Link } from "react-router";

const Breadcrumb = ({ items }) => (
  <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
    <ol className="flex flex-wrap items-center gap-1.5">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <li key={item.label} className="flex items-center gap-1.5">
            {item.to && !last ? (
              <Link
                to={item.to}
                className="py-1 hover:text-brand hover:underline"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={last ? "page" : undefined}
                className={last ? "text-ink" : undefined}
              >
                {item.label}
              </span>
            )}
            {!last && <span aria-hidden="true">/</span>}
          </li>
        );
      })}
    </ol>
  </nav>
);
export default Breadcrumb;

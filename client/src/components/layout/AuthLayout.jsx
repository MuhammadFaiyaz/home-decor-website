import { Link } from "react-router";
import Brand from "../ui/Brand.jsx";

const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="min-h-screen lg:grid lg:grid-cols-2">
    {/* Brand panel: laptop and up */}
    <aside className="relative hidden overflow-hidden bg-linear-to-br from-brand-deep via-brand-dark to-brand p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16 2xl:p-20">
      {/* Soft decorative circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 size-96 rounded-full bg-white/10 2xl:size-[32rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 size-[30rem] rounded-full bg-white/[0.06]"
      />

      <Link
        to="/"
        aria-label="PURON পূরণ, home"
        className="relative inline-block"
      >
        <Brand variant="light" className="h-12 2xl:h-14" />
      </Link>

      <div className="relative max-w-xl">
        <p className="font-serif text-4xl leading-tight xl:text-5xl 2xl:text-6xl">
          Make every room feel like home.
        </p>
        <p className="mt-4 max-w-md text-white/90 2xl:mt-6 2xl:max-w-lg 2xl:text-lg">
          Furniture, lighting and décor, delivered across Bangladesh.
        </p>
      </div>

      <p className="relative text-sm text-white/80 2xl:text-base">
        &copy; {new Date().getFullYear()} PURON
      </p>
    </aside>

    {/* Form side */}
    <div className="flex min-h-screen flex-col">
      {/* Brand bar: mobile and tablet only */}
      <header className="bg-linear-to-r from-brand-deep to-brand px-4 py-4 text-white md:px-8 lg:hidden">
        <Link to="/" aria-label="PURON পূরণ, home" className="inline-block">
          <Brand variant="light" className="h-9" />
        </Link>
      </header>

      <main className="flex flex-1 flex-col px-4 py-8 md:px-8 xl:px-12">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-4 xl:max-w-lg">
          <h1 className="text-3xl font-semibold text-ink md:text-4xl 2xl:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-ink-soft 2xl:text-lg">{subtitle}</p>
          )}

          <div className="mt-8">{children}</div>

          {footer && (
            <div className="mt-6 text-center text-sm text-ink-soft">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  </div>
);

export default AuthLayout;

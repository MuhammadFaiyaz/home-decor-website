import { Link } from 'react-router';

const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="min-h-screen lg:grid lg:grid-cols-2">
    {/* Brand panel: hidden on mobile and tablet */}
    <aside className="hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16 2xl:p-20">
      <Link
        to="/"
        className="font-serif text-2xl font-semibold 2xl:text-3xl"
      >
        Home Décor
      </Link>

      <div className="max-w-xl">
        <p className="font-serif text-4xl leading-tight xl:text-5xl 2xl:text-6xl">
          Make every room feel like home.
        </p>
        <p className="mt-4 max-w-md text-white/70 2xl:mt-6 2xl:max-w-lg 2xl:text-lg">
          Furniture, lighting and décor, delivered across Bangladesh.
        </p>
      </div>

      <p className="text-sm text-white/50 2xl:text-base">
        &copy; {new Date().getFullYear()} Home Décor
      </p>
    </aside>

    {/* Form side */}
    <main className="flex min-h-screen flex-col px-4 py-8 md:px-8 xl:px-12">
      {/* Brand link: only on mobile and tablet */}
      <Link
        to="/"
        className="font-serif text-xl font-semibold text-ink lg:hidden"
      >
        Home Décor
      </Link>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8 xl:max-w-lg">
        <h1 className="text-3xl font-semibold text-ink md:text-4xl 2xl:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-ink-soft 2xl:text-lg">{subtitle}</p>
        )}

        <div className="mt-8">{children}</div>

        {footer && (
          <div className="mt-6 text-center text-sm text-ink-soft">{footer}</div>
        )}
      </div>
    </main>
  </div>
);

export default AuthLayout;
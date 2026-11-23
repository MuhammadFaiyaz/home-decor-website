import { Link } from "react-router";

const Forbidden = () => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
    <p className="font-serif text-6xl font-semibold text-blood">403</p>
    <h1 className="text-2xl font-semibold">You do not have access to this page</h1>
    <p className="max-w-sm text-ink-soft">
      This area is for store admins only.
    </p>
    <Link to="/" className="text-blood hover:underline">
      Back to home
    </Link>
  </main>
);

export default Forbidden;
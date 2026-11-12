import { Link } from 'react-router';

const NotFound = () => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
    <p className="font-serif text-6xl font-semibold text-blood">404</p>
    <h1 className="text-2xl font-semibold">Page not found</h1>
    <Link to="/" className="text-blood hover:underline">
      Back to home
    </Link>
  </main>
);

export default NotFound;
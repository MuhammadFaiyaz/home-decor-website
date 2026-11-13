import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';

const Profile = () => {
  const { user } = useAuth();

  return (
    <main className="mx-auto min-h-screen w-full max-w-md px-4 py-10 md:max-w-2xl md:px-8">
      <h1 className="text-3xl font-semibold">My profile</h1>

      <dl className="mt-6 divide-y divide-line rounded-lg border border-line">
        <div className="flex justify-between p-4">
          <dt className="text-ink-soft">Name</dt>
          <dd className="font-medium">{user.name}</dd>
        </div>
        <div className="flex justify-between p-4">
          <dt className="text-ink-soft">Email</dt>
          <dd className="font-medium">{user.email}</dd>
        </div>
        <div className="flex justify-between p-4">
          <dt className="text-ink-soft">Role</dt>
          <dd className="font-medium capitalize">{user.role}</dd>
        </div>
      </dl>

      <Link to="/" className="mt-6 inline-block text-blood hover:underline">
        Back to home
      </Link>
    </main>
  );
};

export default Profile;
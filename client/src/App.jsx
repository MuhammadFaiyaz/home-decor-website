import { useState } from 'react';
import AuthLayout from './components/layout/AuthLayout.jsx';
import Alert from './components/ui/Alert.jsx';
import Button from './components/ui/Button.jsx';
import Input from './components/ui/Input.jsx';

function App() {
  const [loading, setLoading] = useState(false);

  const fakeSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue shopping."
      footer={
        <>
          New here? <Button variant="ghost">Create an account</Button>
        </>
      }
    >
      <form onSubmit={fakeSubmit} className="flex flex-col gap-4" noValidate>
        <Alert variant="error">Invalid email or password.</Alert>

        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          inputMode="email"
        />

        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          error="Password is required"
        />

        <div className="text-right">
          <Button variant="ghost">Forgot password?</Button>
        </div>

        <Button type="submit" fullWidth loading={loading}>
          Log in
        </Button>

        <Button variant="secondary" fullWidth>
          Continue with Google
        </Button>
      </form>
    </AuthLayout>
  );
}

export default App;
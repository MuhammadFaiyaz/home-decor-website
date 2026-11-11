function App() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-8 px-4 py-10 md:max-w-2xl md:px-8 lg:max-w-4xl">
      {/* Heading (serif) and body text (sans) */}
      <header className="text-center">
        <h1 className="text-4xl font-semibold text-ink md:text-5xl">
          Home Décor
        </h1>
        <p className="mt-2 text-ink-soft">
          Theme check: white surface, blood red actions.
        </p>
      </header>

      {/* Buttons */}
      <section className="flex flex-col gap-3 md:flex-row">
        <button className="h-12 w-full rounded-lg bg-blood px-6 font-medium tracking-wide text-white transition hover:bg-blood-dark active:bg-blood-deep md:w-auto">
          Primary button
        </button>

        <button className="h-12 w-full rounded-lg border border-line bg-surface px-6 font-medium text-ink transition hover:border-blood hover:text-blood md:w-auto">
          Secondary button
        </button>

        <button
          disabled
          className="h-12 w-full cursor-not-allowed rounded-lg bg-muted px-6 font-medium text-ink-soft md:w-auto"
        >
          Disabled
        </button>
      </section>

      {/* Surface card */}
      <section className="rounded-lg border border-line bg-muted p-4">
        <h2 className="text-xl font-semibold">Surface card</h2>
        <p className="mt-1 text-ink-soft">
          Soft grey surface with a light border. Used for cards and form boxes.
        </p>
      </section>

      {/* Status colors */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Status colors</h2>

        <div className="rounded-lg border border-success/30 bg-success-soft p-3 text-success">
          Success: Order placed, item in stock.
        </div>

        <div className="rounded-lg border border-warning/30 bg-warning-soft p-3 text-warning">
          Warning: Only 2 left in stock.
        </div>

        <div className="rounded-lg border border-danger/30 bg-danger-soft p-3 text-danger">
          Error: Invalid email or password.
        </div>

        <div className="rounded-lg border border-info/30 bg-info-soft p-3 text-info">
          Info: Free delivery on orders over ৳5,000.
        </div>
      </section>

      {/* Input with focus ring */}
      <section className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          placeholder="you@example.com"
          className="h-12 w-full rounded-lg border border-line bg-surface px-4 text-ink placeholder:text-ink-soft focus:border-blood focus:outline-none focus:ring-2 focus:ring-blood/20"
        />
      </section>
    </main>
  );
}

export default App;
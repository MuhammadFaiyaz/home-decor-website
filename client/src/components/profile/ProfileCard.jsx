const ProfileCard = ({ title, children }) => (
  <section className="rounded-none border border-line border-l-4 border-l-brand bg-surface p-4 shadow-sm md:p-5">
    <h2 className="mb-4 font-sans text-xs font-bold uppercase tracking-wider text-ink-soft">
      {title}
    </h2>
    {children}
  </section>
);

export default ProfileCard;
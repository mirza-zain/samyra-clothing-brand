import NotificationToggle from "./(component)/NotificationToggle";

export default function AdminDashboardPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="border-b border-line pb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Dashboard
        </p>
        <h1 className="mt-3 font-display text-4xl leading-none text-ink lg:text-5xl">
          Store overview
        </h1>
        <p className="mt-3 max-w-md text-sm text-clay">
          Manage products, orders and settings for Samyra. Connect your Neon
          database and Cloudinary preset to start adding inventory.
        </p>
      </header>

      <div className="mt-8 space-y-6">
        <NotificationToggle />

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Products", value: "—", note: "Connect DB to load" },
            { label: "Orders", value: "—", note: "Connect DB to load" },
            { label: "Pending", value: "—", note: "Connect DB to load" },
          ].map((card) => (
            <div key={card.label} className="border border-line bg-ivory p-5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-clay">
                {card.label}
              </p>
              <p className="mt-3 font-display text-3xl text-ink">{card.value}</p>
              <p className="mt-1 text-xs text-clay">{card.note}</p>
            </div>
          ))}
        </section>

        <section className="border border-line bg-ivory p-6">
          <h2 className="font-display text-2xl text-ink">Next steps</h2>
          <ul className="mt-4 space-y-2 text-sm text-clay">
            <li>• Set <code className="text-ink">DATABASE_URL</code> and run Drizzle migrations.</li>
            <li>• Set Cloudinary <code className="text-ink">NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> and <code className="text-ink">NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code> (unsigned).</li>
            <li>• Generate VAPID keys and set <code className="text-ink">NEXT_PUBLIC_VAPID_PUBLIC_KEY</code> / <code className="text-ink">VAPID_PRIVATE_KEY</code> to enable order notifications.</li>
            <li>• Create an admin user (role <code className="text-ink">admin</code>) via Better Auth to access this panel.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}

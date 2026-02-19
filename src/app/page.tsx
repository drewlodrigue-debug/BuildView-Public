import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex h-16 items-center justify-between">
          <span className="text-xl font-bold tracking-tight">
            Build<span className="text-brand-600">View</span>
          </span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900">
              Sign in
            </Link>
            <Link href="/register" className="btn-primary">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 border border-brand-200 px-4 py-1.5 text-xs font-medium text-brand-700 mb-6">
          Built for aftermarket wheel shops
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-gray-900 max-w-3xl mx-auto leading-tight">
          Let customers see their wheels
          <span className="text-brand-600"> before they buy</span>
        </h1>
        <p className="mt-6 text-xl text-gray-500 max-w-2xl mx-auto">
          Embed a wheel visualizer on your shop&apos;s website. Customers upload
          a photo of their vehicle, pick wheels from your inventory, and see an
          accurate preview — then request a quote.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/register" className="btn-primary text-base px-8 py-3">
            Start free trial
          </Link>
          <Link
            href="/embed/demo-shop"
            target="_blank"
            className="btn-secondary text-base px-8 py-3"
          >
            See live demo
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center mb-12">
            How it works for your customers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "1", title: "Select their vehicle", desc: "Year, make, model, and trim from a searchable list." },
              { step: "2", title: "Upload a photo", desc: "One photo of their vehicle from a 3/4 or front angle." },
              { step: "3", title: "Pick wheels", desc: "Browse your shop's inventory and see them overlaid instantly." },
              { step: "4", title: "Request a quote", desc: "Save the build and submit their contact info — goes straight to your inbox." },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-brand-600 text-white text-xl font-bold flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For shops */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">
              One snippet. Your entire inventory.
            </h2>
            <ul className="space-y-4 text-gray-600">
              {[
                "Paste one line of code into any website (Squarespace, WordPress, Shopify).",
                "Upload your wheel catalog — we match it against common bolt patterns.",
                "All quote requests land in your BuildView dashboard.",
                "No monthly contracts during trial. Cancel any time.",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/register" className="btn-primary mt-8 inline-flex">
              Create your shop account
            </Link>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 font-mono text-sm">
            <p className="text-gray-400 mb-2">{"<!-- Paste into your website -->"}</p>
            <p className="text-green-400">{"<script"}</p>
            <p className="text-yellow-300 pl-4">{'  src="https://buildview.io/embed.js"'}</p>
            <p className="text-yellow-300 pl-4">{'  data-shop="your-shop-slug"'}</p>
            <p className="text-yellow-300 pl-4">{'  async'}</p>
            <p className="text-green-400">{">"}</p>
            <p className="text-green-400">{"</script>"}</p>
            <p className="text-gray-500 mt-4">{"/* That's it. The widget renders "}</p>
            <p className="text-gray-500">{"   wherever you drop the tag. */"}</p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Simple pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Trial",
                price: "Free",
                period: "30 days",
                features: ["Up to 50 wheel SKUs", "Unlimited builds", "Email quote leads", "Iframe + JS embed"],
                cta: "Start free",
                href: "/register",
                highlight: false,
              },
              {
                name: "Starter",
                price: "$49",
                period: "/month",
                features: ["Up to 500 wheel SKUs", "Unlimited builds", "Email quote leads", "Iframe + JS embed", "Custom theme color"],
                cta: "Get started",
                href: "/register",
                highlight: true,
              },
              {
                name: "Pro",
                price: "$129",
                period: "/month",
                features: ["Unlimited SKUs", "Priority support", "CSV bulk import", "White-label widget", "Custom domain"],
                cta: "Contact us",
                href: "/register",
                highlight: false,
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`card p-8 ${tier.highlight ? "ring-2 ring-brand-600" : ""}`}
              >
                {tier.highlight && (
                  <div className="text-xs font-semibold text-brand-600 uppercase tracking-wide mb-2">
                    Most popular
                  </div>
                )}
                <h3 className="text-xl font-bold">{tier.name}</h3>
                <div className="mt-3 mb-6">
                  <span className="text-4xl font-bold">{tier.price}</span>
                  <span className="text-gray-500 ml-1">{tier.period}</span>
                </div>
                <ul className="space-y-2 mb-8">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="text-brand-600">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link href={tier.href} className={tier.highlight ? "btn-primary w-full justify-center" : "btn-secondary w-full justify-center"}>
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} BuildView. All rights reserved.
          </span>
          <div className="flex gap-6 text-sm text-gray-400">
            <Link href="/login">Sign in</Link>
            <Link href="/register">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

export default function TermsAndConditions() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      <main className="mx-auto w-full max-w-4xl flex-grow px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-8 tracking-tighter">
          Terms & Conditions
        </h1>
        <p className="text-sm text-muted-strong mb-12 uppercase tracking-widest font-semibold">
          Last updated: February 25, 2026
        </p>

        <section className="space-y-10 sm:space-y-12">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">
              1. Acceptance of Terms
            </h2>
            <p className="text-muted-strong leading-relaxed">
              By accessing or using the services provided by Matembo Tech, you
              agree to be bound by these Terms & Conditions. If you do not agree
              to these terms, please do not use our services.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">
              2. Use of Services
            </h2>
            <p className="text-muted-strong leading-relaxed">
              You agree to use our services only for lawful purposes and in a
              way that does not infringe the rights of others or restrict or
              inhibit anyone else&apos;s use and enjoyment of the services.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">
              3. Intellectual Property
            </h2>
            <p className="text-muted-strong leading-relaxed">
              All content on our website and provided through our services,
              including text, graphics, logos, and software, is the property of
              Matembo Tech and is protected by intellectual property laws.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">
              4. Limitation of Liability
            </h2>
            <p className="text-muted-strong leading-relaxed">
              Matembo Tech shall not be liable for any indirect, incidental,
              special, or consequential damages resulting from the use or
              inability to use our services.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">
              5. Termination
            </h2>
            <p className="text-muted-strong leading-relaxed">
              We reserve the right to terminate or suspend your access to our
              services at any time, without prior notice, for conduct that we
              believe violates these terms or is harmful to other users.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

import { Logo } from "./Navbar";

export function Footer() {
  return (
    <footer id="contact" className="scroll-mt-20 border-t border-pinka-rose/15 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-pinka-gray">Cravings? We've Got You, Dapitan! Find where to eat around Dapitan City and see what's open right now.</p>
        </div>
        <div>
          <h4 className="font-heading font-semibold text-pinka-charcoal">Contact</h4>
          <p className="mt-3 text-sm text-pinka-gray">
            Questions or want to suggest a place? Open any restaurant and tap <b className="text-pinka-deep">Send a Message 💗</b> to reach us on WhatsApp.
          </p>
        </div>
        <div>
          <h4 className="font-heading font-semibold text-pinka-charcoal">Good to know</h4>
          <p className="mt-3 text-sm text-pinka-gray">
            Restaurant details and hours come from OpenStreetMap contributors and may be incomplete or out of date. Pinka doesn't take orders or process delivery or payments.
          </p>
        </div>
      </div>
      <div className="border-t border-pinka-rose/10 py-4 text-center text-xs text-pinka-gray">© {new Date().getFullYear()} Pinka · Map © Google · Restaurant data © OpenStreetMap contributors</div>
    </footer>
  );
}

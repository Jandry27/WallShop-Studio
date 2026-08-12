import "../globals.css";
import { getDictionary } from "../dictionaries";
import CustomCursor from "../components/CustomCursor";

export const metadata = {
  title: "WallShop Studio - Premium Wallpapers",
  description: "Premium 4K wallpapers. Exclusive gallery.",
};

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  const dict = getDictionary(lang);

  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <CustomCursor />
        {/* Navbar */}
        <header className="navbar">
          <div className="container navbar-content">
            <a href={`/${lang}`} className="logo">WALLSHOP STUDIO</a>
            <nav className="nav-links">
              <a href="#" className="nav-link">{dict.nav.collection}</a>
              <a href="#" className="nav-link">{dict.nav.about}</a>
            </nav>
          </div>
        </header>

        {/* Main Content */}
        {children}

        {/* Footer */}
        <footer className="footer">
          <div className="container footer-content">
            <div className="footer-brand">
              <h3>WallShop Studio</h3>
              <p>{dict.footer.brandDesc}</p>
            </div>
            <div className="footer-links">
              <a href={`/${lang}/terms`}>{dict.footer.terms}</a>
              <a href={`/${lang}/privacy`}>{dict.footer.privacy}</a>
              <a href={`/${lang}/contact`}>{dict.footer.contact}</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

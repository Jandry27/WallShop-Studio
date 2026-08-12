import { getDictionary } from "../dictionaries";
import ScrollReveal from "../components/ScrollReveal";

export const revalidate = 60; // Refrescar caché cada 60 segundos automáticamente

async function getProducts() {
  const token = process.env.GUMROAD_ACCESS_TOKEN;
  if (!token) return [];

  try {
    const res = await fetch('https://api.gumroad.com/v2/products', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      return data.products.map(p => ({
        id: p.id,
        title: p.name,
        price: p.price / 100,
        imageThumb: p.preview_url || p.thumbnail_url,
        buyUrl: p.short_url,
        category: "Collection" 
      }));
    }
  } catch (error) {
    console.error("Error fetching Gumroad products:", error);
  }
  return [];
}

export default async function Home({ params }) {
  const { lang } = await params;
  const products = await getProducts();
  const dict = getDictionary(lang);

  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <div className="container animate-fade-in-up">
          <h1 className="hero-title">{dict.hero.title}</h1>
          <p className="hero-subtitle">{dict.hero.subtitle}</p>
        </div>
      </section>

      {/* Infinite Marquee */}
      <div className="marquee-wrapper">
        <div className="marquee-content">
          ✦ PREMIUM 4K WALLPAPERS ✦ INSTANT DOWNLOAD ✦ OLD MONEY AESTHETICS ✦ EXCLUSIVE COLLECTION ✦ PREMIUM 4K WALLPAPERS ✦ INSTANT DOWNLOAD ✦ OLD MONEY AESTHETICS ✦ EXCLUSIVE COLLECTION ✦
        </div>
      </div>

      {/* Gallery Section */}
      <section className="container">
        {products.length === 0 ? (
          <ScrollReveal delay={200}>
            <p style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
              {dict.gallery.empty}
            </p>
          </ScrollReveal>
        ) : (
          <div className="gallery-grid">
            {products.map((product, index) => (
              <ScrollReveal key={product.id} delay={(index % 3) * 150}>
                <a 
                  href={product.buyUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{display: 'block'}}
                >
                  <div className="gallery-item">
                    <img 
                      src={product.imageThumb} 
                      alt={product.title} 
                      className="gallery-img" 
                    />
                    {/* Desktop overlay (hidden on mobile via CSS) */}
                    <div className="gallery-overlay">
                      <span className="gallery-category">{dict.nav.collection}</span>
                      <h3 className="gallery-title">{product.title}</h3>
                      <div className="gallery-price">${product.price.toFixed(2)} USD</div>
                      <span className="gallery-btn">{dict.gallery.buyAction}</span>
                    </div>
                    {/* Mobile info panel below image (hidden on desktop via CSS) */}
                    <div className="gallery-info-mobile">
                      <span className="m-category">{dict.nav.collection}</span>
                      <span className="m-title">{product.title}</span>
                      <span className="m-price">${product.price.toFixed(2)} USD</span>
                      <span className="m-btn">{dict.gallery.buyAction}</span>
                    </div>
                  </div>
                </a>
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

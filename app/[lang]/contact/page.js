import { getDictionary } from "../../dictionaries";

export default async function ContactPage({ params }) {
  const { lang } = await params;
  const dict = getDictionary(lang);

  return (
    <main className="container" style={{ padding: '6rem 2rem', maxWidth: '800px', margin: '0 auto', minHeight: '60vh' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>{dict.contact.title}</h1>
      <div style={{ lineHeight: '1.8', color: 'var(--text-secondary)' }}>
        <p>{dict.contact.content}</p>
        <div style={{ marginTop: '3rem', padding: '2rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px' }}>
          <p style={{ margin: 0, fontWeight: 500 }}>{dict.contact.emailLabel}</p>
          <a href={`mailto:${dict.contact.email}`} style={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: 600, display: 'inline-block', marginTop: '0.5rem' }}>
            {dict.contact.email}
          </a>
        </div>
      </div>
    </main>
  );
}

import { getDictionary } from "../../dictionaries";

export default async function PrivacyPage({ params }) {
  const { lang } = await params;
  const dict = getDictionary(lang);

  return (
    <main className="container" style={{ padding: '6rem 2rem', maxWidth: '800px', margin: '0 auto', minHeight: '60vh' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>{dict.privacy.title}</h1>
      <div style={{ lineHeight: '1.8', color: 'var(--text-secondary)' }}>
        <p>{dict.privacy.content}</p>
      </div>
    </main>
  );
}

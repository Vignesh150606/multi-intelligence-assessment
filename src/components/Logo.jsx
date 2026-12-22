// M is a sound wave, I is a text cursor, A is a solid pyramid: musical, linguistic, spatial.
export default function Logo() {
  return <svg className="logo" viewBox="0 0 58 28" width="58" height="28" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 24V5l8 11 8-11v19" stroke="var(--musical)" strokeWidth="5" />
    <path d="M26.5 4h6M26.5 24.5h6M29.5 4v20.5" stroke="var(--linguistic)" strokeWidth="3.4" />
    <path d="M47 1.8v24.7h-9.2z" fill="#3fa9b5" />
    <path d="M47 1.8l9.4 24.7H47z" fill="#0b6e7a" />
  </svg>;
}

import Link from "next/link";

export default function NotFound() {
  return (
    <section className="register-card register-content">
      <h2 className="register-section-title">Страница не найдена</h2>
      <Link className="link" href="/">
        Вернуться в журнал
      </Link>
    </section>
  );
}

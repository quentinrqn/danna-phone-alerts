import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <p className={styles.brand}>DannaPatiss</p>
      <h1 className={styles.title}>Alertes téléphone</h1>
      <p className={styles.lead}>
        Ce service envoie une notification ntfy sur le téléphone de Quentin
        quand le site reçoit une visite (regroupées) ou une commande.
      </p>

      <section className={styles.section}>
        <h2>Endpoints</h2>
        <ul>
          <li>
            <code>POST /api/visit</code> — ping visite (batch ~45&nbsp;s)
          </li>
          <li>
            <code>POST /api/order</code> — alerte commande (priorité haute)
          </li>
          <li>
            <code>GET /api/health</code> — statut
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>Abonnement ntfy</h2>
        <p>
          Ouvrez l’app <strong>ntfy</strong> (iOS / Android) ou{" "}
          <a href="https://ntfy.sh/app" rel="noreferrer" target="_blank">
            ntfy.sh/app
          </a>
          , puis abonnez-vous au topic défini dans le secret{" "}
          <code>NTFY_TOPIC</code> (guide projet, hors dépôt).
        </p>
      </section>

      <p className={styles.foot}>
        CORS autorisé pour dannapatiss.fr et danna-patiss-even.vercel.app.
      </p>
    </main>
  );
}

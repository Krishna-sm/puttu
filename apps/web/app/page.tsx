import styles from "./page.module.css";

export default function HomePage() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>Puttu</h1>
        <p>
          Centralized, zero-leak multi-provider file management platform
          monorepo template.
        </p>
      </main>
    </div>
  );
}

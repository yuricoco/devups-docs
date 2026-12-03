import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import styles from './index.module.css';

const strengths = [
  {
    icon: '🗂️',
    title: 'Le disque est le modèle',
    text: "Pas de table de configuration ni de fichier de routes central : un dossier qui porte un *Core.json existe pour le framework, et c'est ce scan qui établit la liste des modules et des entités.",
  },
  {
    icon: '⚙️',
    title: 'Un moteur, tous les écrans',
    text: "Listes et formulaires se déclarent en PHP (tableaux de champs) ; un moteur unique rend tous les écrans du back-office. Changer le moteur change tout d'un coup.",
  },
  {
    icon: '🔀',
    title: 'Trois styles d’API, une base',
    text: "Générique pour n'importe quelle entité, REST dédié par FrontController, ou routes libres pour le non-CRUD : trois façons de servir les mêmes données.",
  },
  {
    icon: '🚀',
    title: 'Du PHP 8.3 moderne',
    text: "Attributs PHP 8 pour le routage et le mapping Doctrine, adaptateurs PSR-11 / PSR-3 / PSR-15, Doctrine ORM 3 — sans dette de compatibilité descendante.",
  },
];

const concepts = [
  {
    title: 'Le Datacore',
    text: "Le scan du disque qui transforme une arborescence de fichiers JSON en modules, entités et droits.",
    href: '/reference/tome-1-le-socle-et-le-demarrage/chapitre-1-quest-ce-que-devups',
  },
  {
    title: 'Tchutte',
    text: "La couche d'exécution maison (Model → QueryBuilder → DBAL) : toute lecture et écriture y passe, jamais par Doctrine.",
    href: '/reference/tome-2-les-donnees/chapitre-3-les-trois-classes-de-la-couche-dacces',
  },
  {
    title: 'Trois styles d’API',
    text: "Générique, REST par entité, ou routes libres — cohabitent sur les mêmes contrôleurs et les mêmes entités.",
    href: '/reference/tome-3-linterface/chapitre-2-les-trois-styles-dapi',
  },
  {
    title: 'Routage par attributs',
    text: "#[GET], #[POST], #[Auth]… des attributs PHP 8 natifs, sans bibliothèque de lecture d'annotations.",
    href: '/reference/tome-3-linterface/chapitre-1-les-annotations-de-route',
  },
  {
    title: 'Composants & modules',
    text: "Un projet se découpe en composants (domaines) puis en modules (fonctionnalités) — convention, pas contrainte technique.",
    href: '/reference/tome-1-le-socle-et-le-demarrage/chapitre-2-anatomie-dun-projet',
  },
  {
    title: 'Back-office prêt à l’emploi',
    text: "Rôles et droits, journal d'erreurs, CMS, notifications : le socle `devups` livre un back-office de suivi complet.",
    href: '/reference/tome-4-les-modules-fournis/chapitre-2-les-roles-et-les-droits',
  },
];

const updates = [
  "PHP 8.3 minimum, intégration continue sur 8.3 / 8.4 / 8.5",
  "Doctrine ORM 3 : mapping par attributs PHP 8 sur les 41 entités du socle",
  "Blade reconstruit directement sur illuminate/view (philo/laravel-blade, abandonné, retiré)",
  "Routage par attributs PHP 8 natifs (#[GET], #[POST]…), fin des annotations docblock",
  "Nouveaux adaptateurs Devups\\Container (PSR-11), Devups\\Logger (PSR-3), middleware PSR-15",
  "Qualité : phpstan niveau 1 → 5, 454 tests, 0 échec",
];

const partners = [
  {name: 'AfroSkills', src: '/partners/afroskillslogo.png'},
  {name: 'Dyulaba', src: '/partners/dyulaba.png'},
  {name: 'Rabawa', src: '/partners/rabawa.png'},
];

export default function Home() {
  return (
    <Layout
      title="Devups — Framework PHP pour back-offices et API"
      description="Devups est un framework PHP où l'arborescence de fichiers est le modèle de données : un générateur produit entités, formulaires, listes et contrôleurs d'un back-office complet.">
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <span className={styles.heroEyebrow}>Devups 8.0 — PHP 8.3+</span>
          <h1 className={styles.heroTitle}>
            Le framework PHP où <span className={styles.accent}>le disque est le modèle</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Un générateur produit, à partir de fichiers JSON de description, l'entité, le
            formulaire, la liste et les contrôleurs d'un écran d'administration complet — avec
            un back-office prêt à l'emploi : rôles et droits, journal, CMS, notifications.
          </p>
          <div className={styles.heroButtons}>
            <Link className={styles.btnPrimary} to="/demarrage">
              Démarrer en 5 minutes →
            </Link>
            <Link className={styles.btnSecondary} to="/reference">
              Voir la référence
            </Link>
            <Link
              className={styles.btnSecondary}
              to="https://github.com/yuricoco/devups-package">
              GitHub
            </Link>
          </div>
          <div className={styles.codeBlock}>
            <div className={styles.codeBlockHeader}>
              <span className={styles.codeDot} />
              <span className={styles.codeDot} />
              <span className={styles.codeDot} />
            </div>
            <pre>
              <span className={styles.prompt}>$</span> composer create-project spacekola/devups monprojet{'\n'}
              <span className={styles.prompt}>$</span> cd monprojet && composer install{'\n'}
              <span className={styles.prompt}>$</span> php devups serve
            </pre>
          </div>
        </div>
      </header>

      <section className={styles.trustSection}>
        <p className={styles.trustLabel}>Ils utilisent déjà Devups</p>
        <div className={styles.trustLogos}>
          {partners.map((p) => (
            <img key={p.name} src={p.src} alt={p.name} loading="lazy" />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <p className={styles.sectionKicker}>Pourquoi Devups</p>
          <h2 className={styles.sectionTitle}>Quatre idées, pas cinquante concepts</h2>
          <p className={styles.sectionSubtitle}>
            Le framework tient sur un petit nombre de principes qui se composent, plutôt que sur
            une pile d'abstractions à apprendre une par une.
          </p>
        </div>
        <div className={`${styles.grid} ${styles.grid4}`}>
          {strengths.map((s) => (
            <div className={styles.card} key={s.title}>
              <div className={styles.cardIcon}>{s.icon}</div>
              <h3 className={styles.cardTitle}>{s.title}</h3>
              <p className={styles.cardText}>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionAlt}`}>
        <div className={styles.sectionHeader}>
          <p className={styles.sectionKicker}>Concepts clés</p>
          <h2 className={styles.sectionTitle}>Ce qu'il faut comprendre en premier</h2>
          <p className={styles.sectionSubtitle}>
            Six notions qui reviennent dans toute la référence — chacune renvoie au chapitre qui
            la détaille.
          </p>
        </div>
        <div className={`${styles.grid} ${styles.grid3}`}>
          {concepts.map((c) => (
            <Link className={styles.conceptCard} to={c.href} key={c.title}>
              <h3 className={styles.cardTitle}>
                {c.title} <span className={styles.arrow}>→</span>
              </h3>
              <p className={styles.cardText}>{c.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <p className={styles.sectionKicker}>Dernières mises à jour</p>
          <h2 className={styles.sectionTitle}>Chantier v8.0 — modernisation</h2>
        </div>
        <div className={styles.updatesWrap}>
          <div className={styles.updatesCard}>
            <div className={styles.updatesHeader}>
              <span className={styles.versionBadge}>v8.0.0</span>
              <span className={styles.updatesDate}>21 novembre 2026</span>
            </div>
            <div className={styles.updatesGrid}>
              {updates.map((u) => (
                <div className={styles.updateItem} key={u}>
                  <span className={styles.bullet}>✓</span>
                  <span>{u}</span>
                </div>
              ))}
            </div>
            <div className={styles.updatesFooter}>
              <Link to="/migration/8.0">Guide de migration complet →</Link>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <h2 className={styles.sectionTitle}>Prêt à construire votre premier module ?</h2>
        <p className={styles.sectionSubtitle} style={{margin: '0 auto 1.75rem'}}>
          De zéro à un écran d'administration fonctionnel, en suivant le Tome I de la référence.
        </p>
        <div className={styles.heroButtons} style={{marginBottom: 0}}>
          <Link className={styles.btnPrimary} to="/demarrage">
            Commencer →
          </Link>
          <Link className={styles.btnSecondary} to="/reference">
            Explorer la référence
          </Link>
        </div>
      </section>
    </Layout>
  );
}

import { Wordmark } from '../components/Wordmark';
import { appLinks } from '../config';
import styles from './Footer.module.css';

const columns = [
  {
    title: 'Produto',
    links: [
      { label: 'Treinar', href: '#treinar' },
      { label: 'Nutrição', href: '#nutricao' },
      { label: 'Progresso', href: '#evolucao' },
      { label: 'Preços', href: '#precos' },
    ],
  },
  {
    title: 'Para PTs',
    links: [
      { label: 'Como funciona', href: '#para-pts' },
      { label: 'Criar perfil', href: appLinks.startAsTrainer },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacidade', href: '/privacidade' },
      { label: 'Termos', href: '/termos' },
    ],
  },
] as const;

/** Rodapé */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        <Wordmark />
        <p>
          Treino, nutrição e personal trainers.
          <br />
          Feito em Portugal.
        </p>
        <small>© 2026 Trakio</small>
      </div>
      <nav className={styles.columns} aria-label="Rodapé">
        {columns.map((column) => (
          <div key={column.title}>
            <h3>{column.title}</h3>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </footer>
  );
}

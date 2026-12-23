import { useId, useRef, useState } from 'react';
import iconMinus from '../assets/figma/icon-minus.svg';
import iconPlus from '../assets/figma/icon-plus.svg';
import { useRevealChildren } from '../hooks/useInView';
import styles from './Faq.module.css';

const questions = [
  {
    q: 'Preciso de um PT para usar o Trakio?',
    a: 'Não. Podes criar os teus planos ou usar modelos prontos. Se quiseres, contratas um PT mais tarde no marketplace, dentro da app.',
  },
  {
    q: 'Como instalo no telemóvel?',
    a: 'Não precisas de loja. No iPhone, abre a app no Safari, toca em Partilhar e escolhe "Adicionar ao ecrã principal". No Android, toca em "Instalar app". Fica com ícone e abre em ecrã inteiro.',
  },
  {
    q: 'Onde ficam os meus dados?',
    a: 'Nesta versão de teste ficam só no teu telemóvel. Não os recebemos nem fazemos cópia, por isso não passam para outro telemóvel.',
  },
  {
    q: 'Como funciona o pagamento ao PT?',
    a: 'Pagas o acompanhamento dentro da app, com cartão, através do Stripe. O valor vai diretamente para o PT; o Trakio fica com 10% para manter a plataforma. Na versão de teste os pagamentos são simulados e nada é cobrado.',
  },
  {
    q: 'Posso cancelar o Premium quando quiser?',
    a: 'Sim. Cancelas nas definições da conta e confirmas antes de terminar. Continuas com o Premium até ao fim do mês já pago e não há fidelização.',
  },
  {
    q: 'Em que línguas está disponível?',
    a: 'Por agora só em português de Portugal. O inglês vem a seguir.',
  },
] as const;

/** Perguntas frequentes — accordion, first one open. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();
  const section = useRef<HTMLElement>(null);
  useRevealChildren(section);

  return (
    <section ref={section} className={styles.section} aria-labelledby={`${baseId}-title`}>
      <div className={styles.intro} data-reveal>
        <h2 id={`${baseId}-title`}>Perguntas frequentes</h2>
        <p>O essencial antes de instalares.</p>
      </div>
      <div className={styles.accordion} data-reveal>
        {questions.map((item, index) => {
          const expanded = open === index;
          const panelId = `${baseId}-panel-${index}`;
          return (
            <div key={item.q} className={styles.item} data-open={expanded}>
              <h3>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(expanded ? null : index)}
                >
                  <span>{item.q}</span>
                  <img src={expanded ? iconMinus : iconPlus} alt="" width={18} height={18} />
                </button>
              </h3>
              <div id={panelId} className={styles.panel} role="region" aria-hidden={!expanded}>
                <div>
                  <p>{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

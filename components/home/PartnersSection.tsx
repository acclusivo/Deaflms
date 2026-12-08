'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { Partner, PARTNERS, getVerifiedPartners } from '@/data/partners';
import styles from './PartnersSection.module.css';

export interface PartnersSectionProps {
  title?: string;
  subtitle?: string;
  partners?: Partner[];
  showCategoryBadges?: boolean;
  className?: string;
}

export function PartnersSection({
  title = 'Partners & collaborators',
  subtitle = 'Organisations working with Acclusivo to support accessible learning.',
  partners = PARTNERS,
  showCategoryBadges = true,
  className = '',
}: PartnersSectionProps) {
  const [paused, setPaused] = useState(false);
  const organisations = getVerifiedPartners(partners);
  if (!organisations.length) return null;
  const content = (partner: Partner) => <>
    <div className={styles.logo}><Image src={partner.logo} alt="" fill sizes="144px" className="object-contain" /></div>
    <span className={styles.name}>{partner.name}</span>
    {showCategoryBadges && partner.category && <span className={styles.category}>{partner.category}</span>}
  </>;
  return (
    <section id="partners" aria-labelledby="partners-section-title" className={`border-b border-slate-200 bg-white py-12 ${className}`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><h2 id="partners-section-title" className="text-2xl font-semibold tracking-tight text-[#00177D]">{title}</h2><p className="mt-2 leading-relaxed text-slate-600">{subtitle}</p></div>
          <button type="button" className={styles.control} onClick={() => setPaused(value => !value)} aria-controls="partner-logo-strip" aria-label={paused ? 'Resume partner logo animation' : 'Pause partner logo animation'}>
            {paused ? <Play size={16} aria-hidden="true"/> : <Pause size={16} aria-hidden="true"/>}{paused ? 'Resume motion' : 'Pause motion'}
          </button>
        </div>
        <div id="partner-logo-strip" className={styles.viewport} data-paused={paused}>
          <div className={styles.track}>
            <ul className={styles.group} aria-label="Partner organisations">
              {organisations.map(partner => <li key={partner.id} className={styles.item}>
                {partner.website ? <a href={partner.website} target="_blank" rel="noopener noreferrer" aria-label={`${partner.name} (opens in a new tab)`} className={styles.card}>{content(partner)}</a> : <div className={styles.card}>{content(partner)}</div>}
              </li>)}
            </ul>
            <div className={`${styles.group} ${styles.copy}`} aria-hidden="true">
              {organisations.map(partner => <div key={partner.id} className={styles.item}><div className={styles.card}>{content(partner)}</div></div>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PartnersSection;

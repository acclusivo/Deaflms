'use client';

import Image from 'next/image';
import { Partner, PARTNERS, getVerifiedPartners } from '@/data/partners';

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
  const organisations = getVerifiedPartners(partners);
  if (!organisations.length) return null;
  return (
    <section id="partners" aria-labelledby="partners-section-title" className={`border-b border-slate-200 bg-white py-12 ${className}`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <h2 id="partners-section-title" className="text-2xl font-semibold tracking-tight text-[#00177D]">{title}</h2>
        <p className="mt-2 leading-relaxed text-slate-600">{subtitle}</p>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {organisations.map((partner) => {
            const content = <>
              <div className="relative mx-auto h-16 w-full max-w-32"><Image src={partner.logo} alt="" fill sizes="128px" className="object-contain" /></div>
              <span className="mt-4 block text-sm font-semibold leading-5 text-slate-800">{partner.name}</span>
              {showCategoryBadges && partner.category && <span className="mt-1 block text-sm capitalize text-slate-600">{partner.category}</span>}
            </>;
            const style = 'block h-full rounded-xl border border-slate-200 bg-white p-4 text-center';
            return <li key={partner.id}>{partner.website ? <a href={partner.website} target="_blank" rel="noopener noreferrer" aria-label={`${partner.name} (opens in a new tab)`} className={`${style} transition-colors duration-200 hover:border-[#1B4EA7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D]`}>{content}</a> : <div className={style}>{content}</div>}</li>;
          })}
        </ul>
      </div>
    </section>
  );
}

export default PartnersSection;

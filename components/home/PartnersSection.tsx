'use client';

import React from 'react';
import Image from 'next/image';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Partner, PARTNERS, getVerifiedPartners } from '@/data/partners';

export interface PartnersSectionProps {
  title?: string;
  subtitle?: string;
  partners?: Partner[];
  showCategoryBadges?: boolean;
  className?: string;
}

export function PartnersSection({
  title = 'Our Partners & Collaborators',
  subtitle = 'Working together to make accessible digital learning opportunities available to Deaf and hearing learners.',
  partners = PARTNERS,
  showCategoryBadges = true,
  className = '',
}: PartnersSectionProps) {
  // Enforce runtime deduplication on passed partners data
  const verifiedPartners = React.useMemo(() => {
    return getVerifiedPartners(partners);
  }, [partners]);

  if (!verifiedPartners || verifiedPartners.length === 0) {
    return null;
  }

  return (
    <section
      id="partners"
      aria-labelledby="partners-section-title"
      className={`py-14 sm:py-20 border-b border-[#E5EAF3] bg-[#F5F7FC] ${className}`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">

        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E5EAF3] shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1B4EA7]" aria-hidden="true" />
            <span className="text-[11px] font-bold text-[#1B4EA7] tracking-wide uppercase">
              Institutional Trust &amp; Accreditation
            </span>
          </div>

          <h2
            id="partners-section-title"
            className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#00177D] tracking-tight"
          >
            {title}
          </h2>

          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed font-medium">
            {subtitle}
          </p>
        </div>

        {/* Partners Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {verifiedPartners.map((partner) => {
            const hasWebsite = Boolean(partner.website && partner.website.trim().length > 0);
            const CardContent = (
              <div className="p-4 sm:p-5 flex flex-col justify-between h-full space-y-3">
                {/* Logo Container */}
                <div className="relative w-full h-16 sm:h-20 flex items-center justify-center overflow-hidden">
                  <Image
                    src={partner.logo}
                    alt={partner.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                    priority={false}
                  />
                </div>

                {/* Text Metadata */}
                <div className="pt-2 border-t border-[#E5EAF3]/80 text-center space-y-1">
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="text-xs sm:text-sm font-bold text-[#1F2937] leading-tight group-hover:text-[#1B4EA7] transition-colors">
                      {partner.name}
                    </span>
                    {hasWebsite && (
                      <ExternalLink
                        className="w-3 h-3 text-[#64748B] opacity-70 group-hover:opacity-100 group-hover:text-[#1B4EA7] transition-opacity shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  {/* 
                  {partner.description && (
                    <p className="text-[11px] text-[#64748B] line-clamp-1 font-medium">
                      {partner.description}
                    </p>
                  )} */}

                  {/* {showCategoryBadges && partner.category && (
                    <div className="pt-1">
                      <span
                        className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${partner.category === 'partner'
                          ? 'bg-[#EBF2FC] text-[#1B4EA7]'
                          : partner.category === 'collaborator'
                            ? 'bg-[#F0FDF4] text-[#15803D]'
                            : 'bg-[#FFF7ED] text-[#C2410C]'
                          }`}
                      >
                        {partner.category === 'partner'
                          ? 'Strategic Partner'
                          : partner.category === 'collaborator'
                            ? 'Community Collaborator'
                            : 'Institutional Supporter'}
                      </span>
                    </div>
                  )} */}
                </div>
              </div>
            );

            const cardClasses =
              'group bg-white rounded-2xl border border-[#E5EAF3] shadow-xs hover:shadow-md hover:border-[#1B4EA7]/40 transition-all duration-200 flex flex-col justify-between overflow-hidden focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#1B4EA7] focus-visible:ring-offset-2';

            if (hasWebsite) {
              return (
                <a
                  key={partner.id}
                  href={partner.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cardClasses}
                  aria-label={`Visit official website of ${partner.name} (opens in a new tab)`}
                >
                  {CardContent}
                </a>
              );
            }

            return (
              <div key={partner.id} className={cardClasses}>
                {CardContent}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default PartnersSection;

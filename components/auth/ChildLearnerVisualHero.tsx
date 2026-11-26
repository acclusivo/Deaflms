'use client';

import React from 'react';
import Link from 'next/link';

export function ChildLearnerVisualHero() {
  return (
    <div className="relative w-full h-full min-h-[460px] lg:min-h-full flex flex-col justify-between p-8 sm:p-12 lg:p-14 bg-[#F4F7FD] border-b lg:border-b-0 lg:border-r border-[#E2E8F0]">
      {/* Top Header / Logo */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 interactive-target focus:outline-none focus:ring-2 focus:ring-[#1B4EA7] rounded-lg"
          aria-label="DeafLMS Home"
        >
          <span className="text-2xl font-black tracking-tight text-[#00177D]">
            Deaf<span className="text-[#1B4EA7]">LMS</span>
          </span>
        </Link>
      </div>

      {/* Main Illustration Area: Natural, Calm & Friendly */}
      <div className="my-auto py-6 flex flex-col items-center text-center">
        {/* The Single High-Quality Illustration */}
        <div
          className="w-full max-w-[420px] transition-transform duration-300 hover:scale-[1.01]"
          role="img"
          aria-label="Illustration of Deaf children gathered happily around a learning table with a laptop and books."
        >
          <svg
            viewBox="0 0 460 320"
            className="w-full h-auto"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Soft, calm background shadow / base */}
            <ellipse cx="230" cy="285" rx="190" ry="22" fill="#E2E8F0" />
            <ellipse cx="230" cy="282" rx="160" ry="16" fill="#CBD5E1" fillOpacity="0.4" />

            {/* Simple Wooden Learning Table */}
            <rect x="90" y="220" width="280" height="20" rx="10" fill="#E2E8F0" />
            <rect x="95" y="222" width="270" height="12" rx="6" fill="#F1F5F9" />
            <rect x="130" y="240" width="12" height="42" rx="4" fill="#CBD5E1" />
            <rect x="318" y="240" width="12" height="42" rx="4" fill="#CBD5E1" />

            {/* Child 1 (Left): Girl sitting at table, looking happily at the screen */}
            <g id="child-left">
              {/* Torso - Soft Teal Shirt */}
              <path d="M125 155 L175 155 L180 230 L120 230 Z" fill="#0D9488" />
              <path d="M135 155 Q150 162 165 155" stroke="#F8FAFC" strokeWidth="3" fill="none" />

              {/* Arms on table */}
              <path d="M125 165 L105 195 L145 220" stroke="#F59E0B" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M175 165 L190 195 L165 220" stroke="#F59E0B" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />

              {/* Neck & Head */}
              <rect x="143" y="138" width="14" height="20" rx="6" fill="#D97706" />
              <ellipse cx="150" cy="125" rx="24" ry="26" fill="#F59E0B" />

              {/* Natural braided hair with warm tone */}
              <path
                d="M126 125 C126 95 174 95 174 125 C174 110 168 98 150 98 C132 98 126 110 126 125 Z"
                fill="#1E293B"
              />
              <ellipse cx="126" cy="135" rx="5" ry="12" fill="#1E293B" />
              <ellipse cx="174" cy="135" rx="5" ry="12" fill="#1E293B" />
              <circle cx="175" cy="148" r="4" fill="#0D9488" />

              {/* Friendly facial features */}
              <circle cx="142" cy="122" r="3" fill="#1E293B" />
              <circle cx="158" cy="122" r="3" fill="#1E293B" />
              <path d="M144 133 Q150 140 156 133" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <circle cx="138" cy="128" r="3" fill="#FDA4AF" fillOpacity="0.6" />
              <circle cx="162" cy="128" r="3" fill="#FDA4AF" fillOpacity="0.6" />
            </g>

            {/* Child 2 (Center): Boy sitting behind table with hearing aid, smiling warmly */}
            <g id="child-center">
              {/* Torso - Soft Warm Yellow/Amber Shirt */}
              <path d="M205 150 L255 150 L260 225 L200 225 Z" fill="#F59E0B" />
              <path d="M218 150 Q230 158 242 150" stroke="#FFFFFF" strokeWidth="3" fill="none" />

              {/* Arms resting gently near laptop */}
              <path d="M205 160 L185 190 L210 220" stroke="#FBBF24" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M255 160 L275 190 L250 220" stroke="#FBBF24" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />

              {/* Neck & Head */}
              <rect x="223" y="132" width="14" height="20" rx="6" fill="#D97706" />
              <ellipse cx="230" cy="118" rx="25" ry="27" fill="#FBBF24" />

              {/* Natural short curly hair */}
              <path
                d="M205 116 C205 88 255 88 255 116 C258 102 250 90 230 90 C210 90 202 102 205 116 Z"
                fill="#0F172A"
              />

              {/* Subtle Blue Hearing Aid (authentic, clean detail) */}
              <path d="M253 116 C258 114 259 122 255 126" stroke="#1B4EA7" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <circle cx="251" cy="113" r="2.5" fill="#1B4EA7" />

              {/* Friendly eyes and smile */}
              <circle cx="221" cy="116" r="3" fill="#0F172A" />
              <circle cx="239" cy="116" r="3" fill="#0F172A" />
              <path d="M222 126 Q230 135 238 126" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <circle cx="216" cy="122" r="3" fill="#FDA4AF" fillOpacity="0.6" />
              <circle cx="244" cy="122" r="3" fill="#FDA4AF" fillOpacity="0.6" />
            </g>

            {/* Child 3 (Right): Child with glasses, holding an open book */}
            <g id="child-right">
              {/* Torso - Soft Blue Sweater */}
              <path d="M285 155 L335 155 L340 230 L280 230 Z" fill="#2563EB" />
              <path d="M295 155 Q310 162 325 155" stroke="#FFFFFF" strokeWidth="3" fill="none" />

              {/* Arms holding the book */}
              <path d="M285 165 L270 195 L295 215" stroke="#F59E0B" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M335 165 L350 195 L325 215" stroke="#F59E0B" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />

              {/* Neck & Head */}
              <rect x="303" y="138" width="14" height="20" rx="6" fill="#D97706" />
              <ellipse cx="310" cy="125" rx="24" ry="26" fill="#F59E0B" />

              {/* Soft dark hair */}
              <path
                d="M286 125 C286 95 334 95 334 125 C334 108 328 98 310 98 C292 98 286 108 286 125 Z"
                fill="#1E293B"
              />

              {/* Simple round glasses */}
              <circle cx="301" cy="122" r="7" stroke="#475569" strokeWidth="2" fill="none" />
              <circle cx="319" cy="122" r="7" stroke="#475569" strokeWidth="2" fill="none" />
              <path d="M308 122 L312 122" stroke="#475569" strokeWidth="1.5" />

              <circle cx="301" cy="122" r="2.5" fill="#1E293B" />
              <circle cx="319" cy="122" r="2.5" fill="#1E293B" />
              <path d="M304 133 Q310 140 316 133" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <circle cx="295" cy="128" r="3" fill="#FDA4AF" fillOpacity="0.6" />
              <circle cx="325" cy="128" r="3" fill="#FDA4AF" fillOpacity="0.6" />
            </g>

            {/* Laptop on table in front of children */}
            <g id="table-laptop">
              {/* Screen Base / Keyboard */}
              <polygon points="190,224 245,224 250,230 185,230" fill="#64748B" />
              {/* Upright screen */}
              <rect x="195" y="190" width="46" height="34" rx="4" fill="#334155" />
              <rect x="198" y="193" width="40" height="26" rx="2" fill="#0284C7" />
              {/* Screen content: gentle sign language video frame */}
              <circle cx="218" cy="204" r="5" fill="#F8FAFC" />
              <rect x="210" y="211" width="16" height="6" rx="3" fill="#F8FAFC" />
            </g>

            {/* Open Book on table */}
            <g id="table-book">
              <path d="M285 218 Q305 212 325 218 L325 230 Q305 224 285 230 Z" fill="#EA580C" />
              <path d="M286 217 Q305 214 305 216 L305 228 Q305 225 286 228 Z" fill="#FFFFFF" />
              <path d="M305 216 Q305 214 324 217 L324 228 Q305 225 305 228 Z" fill="#F8FAFC" />
              {/* Subtle visual lines in book */}
              <line x1="290" y1="220" x2="300" y2="220" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="290" y1="224" x2="298" y2="224" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="310" y1="220" x2="320" y2="220" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="310" y1="224" x2="318" y2="224" stroke="#94A3B8" strokeWidth="1.5" />
            </g>

            {/* Small Colorful Pencil Holder on table */}
            <rect x="105" y="208" width="12" height="16" rx="3" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="108" y1="202" x2="108" y2="208" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="112" y1="199" x2="112" y2="208" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="115" y1="203" x2="115" y2="208" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* The Single Short Headline (As Requested) */}
        <div className="mt-8">
          <h1 className="text-2xl sm:text-3xl font-black text-[#00177D] tracking-tight">
            Learning is fun!
          </h1>
        </div>
      </div>

      {/* Subtle, clean bottom brand note */}
      <div className="text-center lg:text-left text-xs text-[#94A3B8] font-medium">
        Acclusivo DeafLMS • Visual learning for children
      </div>
    </div>
  );
}

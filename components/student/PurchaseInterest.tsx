'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { PURCHASE_OFFER } from '@/lib/purchase-offer';
const control = 'min-h-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900';
export function PurchaseInterest({ completed, standalone = false }: { completed: boolean; standalone?: boolean }) {
  const [loaded,setLoaded]=useState(false);
  const [eligible,setEligible]=useState(false),[choice,setChoice]=useState(''),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
  async function call(body?:unknown) {
    const {data}=await supabase?.auth.getSession() || {data:null};
    if(!data?.session) throw new Error('Sign in to answer.');
    const response=await fetch('/api/purchase-interest',{method:body?'POST':'GET',cache:'no-store',headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
    const result=await response.json();if(!response.ok)throw new Error(result.error);return result;
  }
  useEffect(()=>{let current=true;void call().then(result=>{if(current){setEligible(result.eligible);setChoice(result.choice || '');if(result.choice)setMessage('Your previous answer is saved. You can change it below.');}}).catch(()=>{if(current)setError('The survey is unavailable. Please try again later.');}).finally(()=>{if(current)setLoaded(true);});return()=>{current=false;};},[completed]);
  if(!eligible)return standalone ? <p role="status" className="rounded-xl border border-slate-200 bg-white p-5 leading-7 text-slate-700">{!loaded ? 'Checking survey availability...' : error || 'This optional survey is not available for your account yet. Continue learning and check again later.'}</p> : null;
  return <form className="space-y-4 border-t border-slate-200 pt-6" onSubmit={async e=>{e.preventDefault();setBusy(true);setMessage('');setError('');try{await call({choice,consent,offerVersion:PURCHASE_OFFER.version});setMessage('Thank you. Your answer is saved. No payment has been taken.');}catch(e){setError(e instanceof Error?e.message:'Please retry.');}finally{setBusy(false);}}}>
    <h3 className="text-lg font-semibold text-slate-900">Help us plan paid access</h3>
    <p className="text-sm leading-6 text-slate-700">{PURCHASE_OFFER.description}</p>
    <p className="text-sm text-slate-700">December access stays free. This optional survey is not a purchase or a promise to pay. If a parent or guardian would pay, discuss the offer with them before answering.</p>
    <fieldset disabled={busy} className="space-y-2"><legend className="mb-3 font-semibold">{PURCHASE_OFFER.question}</legend>{[['yes','Yes — I would pay'],['maybe','Maybe — I need more information'],['no','No — not at this price']].map(([value,label])=><label key={value} className={`flex items-center gap-3 rounded-lg border p-3 ${choice===value?'border-blue-900 bg-blue-50':'border-slate-300'}`}><input className={control} type="radio" required name="purchase-interest" value={value} checked={choice===value} onChange={()=>setChoice(value)}/><span>{label}</span></label>)}</fieldset>
    <label className="flex min-h-11 items-start gap-3 text-sm leading-6"><input className={control} type="checkbox" required checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)}/><span>I agree to save my answer with my account and include it in anonymous totals shared with investors. My name and contact details will not be included. I can change my answer.</span></label>
    <button disabled={busy} className={`${control} rounded-lg bg-blue-900 px-5 py-3 font-semibold text-white disabled:opacity-50`}>{busy?'Saving…':'Save my answer'}</button>
    {message&&<p role="status" className="text-sm text-blue-900">{message}</p>}{error&&<p role="alert" className="text-sm text-red-800">{error}</p>}
  </form>;
}

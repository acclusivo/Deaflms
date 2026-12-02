import { NextResponse } from 'next/server';
// Provider reconciliation is not configured. Never trust browser-generated success events.
export async function POST() { return NextResponse.json({error:'Automatic payment verification unavailable. Use manual bank reconciliation.'},{status:503}); }

import 'server-only';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

export const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

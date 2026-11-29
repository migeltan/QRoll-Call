// Owner: Role 5 (Staff Auth + Check-in Scanner).
import { Injectable, signal } from '@angular/core';
import { supabase } from '../supabase/supabase.client';

@Injectable({ providedIn: 'root' })
export class AuthService {
  /** True when a staff member is signed in. */
  readonly isLoggedIn = signal(false);
  /** True when the signed-in staff member is an organizer (only organizers can create events). */
  readonly isOrganizer = signal(false);
  /** Resolves once the saved session has been checked on app start. */
  readonly ready: Promise<void>;

  constructor() {
    this.ready = supabase.auth
      .getSession()
      .then(({ data }) => this.update(!!data.session));

    supabase.auth.onAuthStateChange((_event, session) => {
      // Deferred on purpose: don't call Supabase directly inside this callback.
      setTimeout(() => void this.update(!!session), 0);
    });
  }

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!(await this.isStaff())) {
      await supabase.auth.signOut();
      this.isLoggedIn.set(false);
      throw new Error('NOT_STAFF');
    }
    this.isLoggedIn.set(true);
    this.isOrganizer.set(await this.loadIsOrganizer());
  }

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
    this.isLoggedIn.set(false);
    this.isOrganizer.set(false);
  }

  private async update(hasSession: boolean): Promise<void> {
    const staff = hasSession ? await this.isStaff() : false;
    this.isLoggedIn.set(staff);
    this.isOrganizer.set(staff ? await this.loadIsOrganizer() : false);
  }

  /** Reads the signed-in user's own row in staff_profiles (RLS only lets them see their own). */
  private async loadIsOrganizer(): Promise<boolean> {
    const { data, error } = await supabase.from('staff_profiles').select('role').retry(false).maybeSingle();
    return !error && data?.role === 'organizer';
  }

  private async isStaff(): Promise<boolean> {
    // 'is_staff' is cast because database.types.ts may not list it yet.
    const { data, error } = await supabase.rpc('is_staff' as never);
    return !error && (data as unknown) === true;
  }
}
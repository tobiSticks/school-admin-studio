/**
 * Singleton Auth Hook (useAuth)
 * Global auth state using useSyncExternalStore — no Context Provider needed.
 * Reads from the same profiles / user_portal_roles tables as the existing system.
 */

import { useSyncExternalStore, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';
import type { PortalRole } from '@/config/roleConfig';

interface Profile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  allRoles: PortalRole[];
  role: PortalRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// ---- Module-level singleton store ----
const listeners = new Set<() => void>();

let state: AuthState = {
  user: null,
  session: null,
  profile: null,
  allRoles: [],
  role: null,
  isLoading: true,
  isAuthenticated: false,
};

function emit() {
  listeners.forEach((l) => l());
}

function setState(patch: Partial<AuthState>) {
  state = { ...state, ...patch };
  emit();
}

// Derive active role from localStorage or first available
function resolveActiveRole(roles: PortalRole[]): PortalRole | null {
  if (roles.length === 0) return null;
  const stored = localStorage.getItem('activePortalRole') as PortalRole | null;
  if (stored && roles.includes(stored)) return stored;
  return roles[0];
}

// Fetch profile + roles for a given user
async function loadUserData(user: User) {
  try {
    const [profileRes, rolesRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle(),
      supabase.rpc('get_user_portal_roles', { _user_id: user.id }),
    ]);

    const profile = profileRes.data as Profile | null;
    const allRoles = ((rolesRes.data as string[]) ?? []) as PortalRole[];
    const role = resolveActiveRole(allRoles);

    setState({ profile, allRoles, role, isLoading: false });
  } catch (err) {
    console.error('[useAuth] Error loading user data:', err);
    setState({ isLoading: false });
  }
}

// ---- Initialisation (runs once at module load) ----
let initialized = false;

function init() {
  if (initialized) return;
  initialized = true;

  // 1. Listen for auth changes
  supabase.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null;
    setState({
      user,
      session,
      isAuthenticated: !!user,
      isLoading: !!user, // if user exists, still loading profile/roles
    });

    if (user) {
      loadUserData(user);
    } else {
      setState({ profile: null, allRoles: [], role: null, isLoading: false });
    }
  });

  // 2. Seed initial session
  supabase.auth.getSession().then(({ data: { session } }) => {
    const user = session?.user ?? null;
    setState({
      user,
      session,
      isAuthenticated: !!user,
      isLoading: !!user,
    });
    if (user) {
      loadUserData(user);
    } else {
      setState({ isLoading: false });
    }
  });
}

init();

// ---- Actions ----
async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

async function signUp(email: string, password: string, fullName: string) {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) throw error;
}

async function signOut() {
  localStorage.removeItem('activePortalRole');
  await supabase.auth.signOut();
}

function switchRole(role: PortalRole) {
  if (state.allRoles.includes(role)) {
    localStorage.setItem('activePortalRole', role);
    setState({ role });
  }
}

// ---- React hook via useSyncExternalStore ----
function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): AuthState {
  return state;
}

export function useAuth() {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return {
    ...snap,
    signIn: useCallback(signIn, []),
    signUp: useCallback(signUp, []),
    signOut: useCallback(signOut, []),
    switchRole: useCallback(switchRole, []),
  };
}

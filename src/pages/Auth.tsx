/**
 * Unified Auth Page (/auth)
 * Glassmorphism UI with Sign In / Sign Up toggle and Demo Credentials grid.
 */

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { PORTAL_ROLES, ROLE_CONFIG, getRoleDefaultRoute, type PortalRole } from '@/config/roleConfig';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Copy, LogIn, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const DEMO_PASSWORD = 'PW3450dgT@#';

const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signUpSchema = signInSchema.extend({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
});

const Auth = () => {
  const navigate = useNavigate();
  const { signIn, signUp, allRoles } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const handlePostLogin = useCallback(
    (roles: PortalRole[]) => {
      const stored = localStorage.getItem('activePortalRole') as PortalRole | null;
      const activeRole = stored && roles.includes(stored) ? stored : roles[0];
      if (activeRole) {
        navigate(getRoleDefaultRoute(activeRole), { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    },
    [navigate],
  );

  // Wait briefly for auth state to propagate and roles to load
  const waitForRolesAndRedirect = useCallback(() => {
    let attempts = 0;
    const check = () => {
      attempts++;
      // Read from the hook won't work here since we're outside render;
      // instead rely on supabase RPC directly after login
      supabase.auth.getUser().then(({ data }) => {
        if (!data.user) {
          if (attempts < 10) setTimeout(check, 300);
          return;
        }
        supabase.rpc('get_user_portal_roles', { _user_id: data.user.id }).then(({ data: roles }) => {
          const r = (roles ?? []) as PortalRole[];
          if (r.length > 0 || attempts >= 10) {
            handlePostLogin(r);
          } else {
            setTimeout(check, 300);
          }
        });
      });
    };
    setTimeout(check, 500);
  }, [handlePostLogin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'signup') {
        const parsed = signUpSchema.parse({ email, password, fullName });
        await signUp(parsed.email, parsed.password, parsed.fullName);
        toast.success('Account created! Please check your email to verify.');
        setMode('signin');
      } else {
        const parsed = signInSchema.parse({ email, password });
        await signIn(parsed.email, parsed.password);
        toast.success('Signed in successfully!');
        waitForRolesAndRedirect();
      }
    } catch (err: any) {
      const msg = err?.message ?? 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async (role: PortalRole) => {
    const cfg = ROLE_CONFIG[role];
    setEmail(cfg.demoEmail);
    setPassword(DEMO_PASSWORD);
    setLoading(true);

    try {
      await signIn(cfg.demoEmail, DEMO_PASSWORD);
      toast.success(`Signed in as ${cfg.label}`);
      waitForRolesAndRedirect();
    } catch {
      // Auto-repair: call seed-demo-users for this specific email
      toast.info('Setting up demo account…');
      try {
        const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
        await fetch(
          `https://${projectId}.supabase.co/functions/v1/seed-demo-users`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: cfg.demoEmail }),
          },
        );
        // Retry login
        await signIn(cfg.demoEmail, DEMO_PASSWORD);
        toast.success(`Signed in as ${cfg.label}`);
        waitForRolesAndRedirect();
      } catch (retryErr: any) {
        toast.error(retryErr?.message ?? 'Failed to set up demo account');
      }
    } finally {
      setLoading(false);
    }
  };

  const copyEmail = (demoEmail: string) => {
    navigator.clipboard.writeText(demoEmail);
    toast.success('Email copied!');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900">
      {/* Animated floating shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl animate-float-slow" />
        <div className="absolute top-1/3 right-10 h-56 w-56 rounded-full bg-purple-500/10 blur-3xl animate-float-medium" />
        <div className="absolute bottom-10 left-1/4 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl animate-float-fast" />
      </div>

      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Glassmorphism card */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white">EduBridge SMS</h1>
            <p className="mt-2 text-sm text-white/60">School Management System</p>
          </div>

          {/* Toggle */}
          <div className="flex rounded-lg bg-white/10 p-1 mb-6">
            {(['signin', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 rounded-md py-2 text-sm font-medium transition-all ${
                  mode === m ? 'bg-white/20 text-white shadow' : 'text-white/50 hover:text-white/70'
                }`}
              >
                {m === 'signin' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <Input
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
              />
            )}
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-6">
            <button
              onClick={() => setShowDemo(!showDemo)}
              className="flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors w-full justify-center"
            >
              {showDemo ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              Demo Credentials
            </button>

            {showDemo && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-80 overflow-y-auto pr-1">
                {PORTAL_ROLES.map((role) => {
                  const cfg = ROLE_CONFIG[role];
                  const Icon = cfg.icon;
                  return (
                    <div
                      key={role}
                      className="rounded-lg border border-white/10 bg-white/5 p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className={`h-4 w-4 ${cfg.color}`} />
                        <span className="text-xs font-medium text-white truncate">{cfg.label}</span>
                      </div>
                      <p className="text-[10px] text-white/40 truncate">{cfg.demoEmail}</p>
                      <div className="flex gap-1 mt-auto">
                        <button
                          onClick={() => copyEmail(cfg.demoEmail)}
                          className="flex-1 flex items-center justify-center gap-1 rounded bg-white/10 px-2 py-1 text-[10px] text-white/60 hover:bg-white/20 transition-colors"
                          title="Copy email"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDemoSignIn(role)}
                          disabled={loading}
                          className="flex-1 flex items-center justify-center gap-1 rounded bg-blue-600/80 px-2 py-1 text-[10px] text-white hover:bg-blue-500 transition-colors disabled:opacity-50"
                        >
                          <LogIn className="h-3 w-3" />
                          Sign in
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CSS keyframe animations */}
      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(-30px) translateX(15px); }
        }
        @keyframes float-medium {
          0%, 100% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(20px) translateX(-20px); }
        }
        @keyframes float-fast {
          0%, 100% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(-15px) translateX(10px); }
        }
        .animate-float-slow { animation: float-slow 8s ease-in-out infinite; }
        .animate-float-medium { animation: float-medium 6s ease-in-out infinite; }
        .animate-float-fast { animation: float-fast 4s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default Auth;

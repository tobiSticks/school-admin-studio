/**
 * Tenant Login Page
 * Luxury exclusive authentication for school users
 */

import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Building2, Eye, EyeOff, Loader2, AlertCircle, UserPlus, Copy, Check, KeyRound, Wand2, Shield, Crown, ChevronDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useTenantAuth } from '../contexts/TenantAuthContext';
import { toast } from 'sonner';

const portalCredentials = [
  { portal: 'Ministry of Education', email: 'ministry@demo.com', password: 'PW3450dgT@#', icon: '🏛️' },
  { portal: 'Admin', email: 'admin@demo.com', password: 'PW3450dgT@#', icon: '⚙️' },
  { portal: 'Parent', email: 'parent@demo.com', password: 'PW3450dgT@#', icon: '👨‍👩‍👧' },
  { portal: 'Student', email: 'student@demo.com', password: 'PW3450dgT@#', icon: '🎓' },
  { portal: 'Teacher', email: 'teacher@demo.com', password: 'PW3450dgT@#', icon: '📚' },
  { portal: 'Librarian', email: 'librarian@demo.com', password: 'PW3450dgT@#', icon: '📖' },
  { portal: 'Bursar', email: 'bursar@demo.com', password: 'PW3450dgT@#', icon: '💰' },
  { portal: 'Accountant', email: 'accountant@demo.com', password: 'PW3450dgT@#', icon: '📊' },
  { portal: 'HOD', email: 'hod@demo.com', password: 'PW3450dgT@#', icon: '🏛️' },
  { portal: 'Principal', email: 'principal@demo.com', password: 'PW3450dgT@#', icon: '👑' },
  { portal: 'Vice Principal', email: 'viceprincipal@demo.com', password: 'PW3450dgT@#', icon: '⭐' },
  { portal: 'HR', email: 'hr@demo.com', password: 'PW3450dgT@#', icon: '👥' },
  { portal: 'Exam Officer', email: 'examofficer@demo.com', password: 'PW3450dgT@#', icon: '📝' },
];

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export default function TenantLogin() {
  const navigate = useNavigate();
  const { login, register: registerUser, isLoading } = useTenantAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [selectedCredential, setSelectedCredential] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [usersSeeded, setUsersSeeded] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [revealedPasswords, setRevealedPasswords] = useState<Set<string>>(new Set());
  const credentialsRef = useRef<HTMLDivElement>(null);

  const togglePasswordReveal = (portal: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRevealedPasswords(prev => {
      const next = new Set(prev);
      if (next.has(portal)) next.delete(portal);
      else next.add(portal);
      return next;
    });
  };

  const seedDemoUsers = async (options: { silent?: boolean } = {}): Promise<boolean> => {
    setIsSeeding(true);
    try {
      const { data, error } = await supabase.functions.invoke('seed-demo-users');
      if (error) {
        if (!options.silent) toast.error('Failed to create demo users', { description: error.message });
        return false;
      }
      if (data?.success) {
        setUsersSeeded(true);
        if (!options.silent) toast.success('Demo users created successfully!');
        return true;
      }
      if (!options.silent) toast.error('Failed to create demo users', { description: data?.error || 'Unknown error' });
      return false;
    } catch (err) {
      if (!options.silent) toast.error('Failed to create demo users');
      console.error('Seed error:', err);
      return false;
    } finally {
      setIsSeeding(false);
    }
  };

  const handleCopy = async (text: string, field: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedField(null), 2000);
  };

  const fillCredentials = (email: string, password: string, portal: string) => {
    loginForm.setValue('email', email);
    loginForm.setValue('password', password);
    setSelectedCredential(portal);
    setShowCredentials(false);
    toast.success(`${portal} credentials applied`);
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
  };

  const loginForm = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });
  const registerForm = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const onLoginSubmit = async (data: LoginFormData) => {
    setError(null);
    const firstAttempt = await login(data.email, data.password);
    if (firstAttempt.success) { navigate('/tenant'); return; }

    const isInvalidCreds = (firstAttempt.error ?? '').toLowerCase().includes('invalid login credentials');
    const isDemoEmail = data.email.toLowerCase().endsWith('@demo.com');

    if (isInvalidCreds && isDemoEmail && !usersSeeded) {
      const seeded = await seedDemoUsers({ silent: true });
      if (seeded) {
        const secondAttempt = await login(data.email, data.password);
        if (secondAttempt.success) {
          toast.success('Demo user created. Signed in successfully.');
          navigate('/tenant');
          return;
        }
      }
    }
    setError(firstAttempt.error || 'Login failed. Please try again.');
  };

  const onRegisterSubmit = async (data: RegisterFormData) => {
    setError(null);
    setSuccess(null);
    setIsRegistering(true);
    const result = await registerUser({ email: data.email, password: data.password, fullName: data.fullName });
    if (result.success) {
      setSuccess('Registration successful! You can now log in.');
      registerForm.reset();
    } else {
      setError(result.error || 'Registration failed.');
    }
    setIsRegistering(false);
  };

  const handleToggleCredentials = () => {
    const next = !showCredentials;
    setShowCredentials(next);
    if (next) {
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(145deg, hsl(228 45% 5%), hsl(228 40% 10%), hsl(228 45% 7%))' }}>
      {/* Ambient glow effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-20" style={{ background: 'radial-gradient(circle, hsl(217 91% 55% / 0.3), transparent 70%)' }} />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-15" style={{ background: 'radial-gradient(circle, hsl(262 83% 58% / 0.3), transparent 70%)' }} />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle, hsl(45 90% 55% / 0.3), transparent 70%)' }} />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(hsl(220 20% 80%) 1px, transparent 1px), linear-gradient(90deg, hsl(220 20% 80%) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full animate-pulse"
            style={{
              background: i % 2 === 0 ? 'hsl(217 91% 60% / 0.6)' : 'hsl(262 83% 60% / 0.6)',
              top: `${15 + i * 14}%`,
              left: `${10 + i * 15}%`,
              animationDelay: `${i * 0.8}s`,
              animationDuration: `${2 + i * 0.5}s`,
            }}
          />
        ))}
      </div>

      <div className="relative min-h-screen flex flex-col items-center justify-center py-8 px-4 z-10">
        {/* Logo and Branding */}
        <div className="text-center mb-10 animate-fade-in">
          <div className="relative inline-flex items-center justify-center w-24 h-24 mb-5">
            <div className="absolute inset-0 rounded-2xl animate-pulse" style={{ background: 'linear-gradient(135deg, hsl(217 91% 55% / 0.3), hsl(262 83% 58% / 0.3))', filter: 'blur(12px)' }} />
            <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center border border-white/10" style={{ background: 'linear-gradient(135deg, hsl(217 91% 55%), hsl(262 83% 58%))' }}>
              <Building2 className="h-10 w-10 text-white drop-shadow-lg" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white mb-2" style={{ fontFamily: 'system-ui' }}>
            iSOS
          </h1>
          <p className="text-sm tracking-[0.3em] uppercase font-medium" style={{ color: 'hsl(220 20% 60%)' }}>
            School Management System
          </p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <Shield className="h-3.5 w-3.5" style={{ color: 'hsl(217 91% 60%)' }} />
            <span className="text-xs" style={{ color: 'hsl(220 20% 50%)' }}>Enterprise-Grade Security</span>
          </div>
        </div>

        {/* Login Card */}
        <div className="w-full max-w-md animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div
            className="rounded-2xl border p-[1px] transition-shadow duration-1000"
            style={{
              borderColor: 'hsl(220 20% 20%)',
              background: 'linear-gradient(135deg, hsl(220 20% 18% / 0.5), hsl(220 20% 12% / 0.5))',
              boxShadow: '0 0 40px hsl(217 91% 55% / 0.06), 0 0 80px hsl(262 83% 58% / 0.04)',
            }}
          >
            <div className="rounded-2xl p-8 backdrop-blur-xl" style={{ background: 'hsl(228 35% 10% / 0.85)' }}>
              <div className="space-y-1 mb-6">
                <h2 className="text-xl font-semibold text-white">Welcome back</h2>
                <p className="text-sm" style={{ color: 'hsl(220 15% 55%)' }}>Sign in to access your dashboard</p>
              </div>

              {error && (
                <Alert variant="destructive" className="mb-4 border-red-500/30 bg-red-500/10">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="mb-4 border-emerald-500/30 bg-emerald-500/10">
                  <Check className="h-4 w-4 text-emerald-400" />
                  <AlertDescription className="text-emerald-300">{success}</AlertDescription>
                </Alert>
              )}

              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-5 bg-white/5 border border-white/5">
                  <TabsTrigger value="login" className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/50">Sign In</TabsTrigger>
                  <TabsTrigger value="register" className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/50">Register</TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="space-y-4">
                  <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email" className="text-white/70 text-sm">Email Address</Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="user@school.edu"
                        className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-primary/50 focus-visible:border-primary/40"
                        {...loginForm.register('email')}
                        disabled={isLoading}
                      />
                      {loginForm.formState.errors.email && (
                        <p className="text-xs text-red-400">{loginForm.formState.errors.email.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="login-password" className="text-white/70 text-sm">Password</Label>
                      <div className="relative">
                        <Input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-primary/50 focus-visible:border-primary/40 pr-12"
                          {...loginForm.register('password')}
                          disabled={isLoading}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-12 w-12 hover:bg-transparent text-white/40 hover:text-white/70"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      {loginForm.formState.errors.password && (
                        <p className="text-xs text-red-400">{loginForm.formState.errors.password.message}</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-12 font-semibold text-white border-0 shadow-lg transition-all duration-300 hover:shadow-xl"
                      style={{ background: 'linear-gradient(135deg, hsl(217 91% 50%), hsl(262 83% 55%))', boxShadow: '0 8px 32px hsl(217 91% 50% / 0.3)' }}
                      disabled={isLoading || isSeeding}
                    >
                      {(isLoading || isSeeding) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {isSeeding ? 'Creating Demo Users…' : 'Sign In'}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register" className="space-y-4">
                  <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="register-name" className="text-white/70 text-sm">Full Name</Label>
                      <Input
                        id="register-name"
                        type="text"
                        placeholder="John Doe"
                        className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-primary/50 focus-visible:border-primary/40"
                        {...registerForm.register('fullName')}
                        disabled={isRegistering}
                      />
                      {registerForm.formState.errors.fullName && (
                        <p className="text-xs text-red-400">{registerForm.formState.errors.fullName.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="register-email" className="text-white/70 text-sm">Email Address</Label>
                      <Input
                        id="register-email"
                        type="email"
                        placeholder="user@school.edu"
                        className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-primary/50 focus-visible:border-primary/40"
                        {...registerForm.register('email')}
                        disabled={isRegistering}
                      />
                      {registerForm.formState.errors.email && (
                        <p className="text-xs text-red-400">{registerForm.formState.errors.email.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="register-password" className="text-white/70 text-sm">Password</Label>
                      <div className="relative">
                        <Input
                          id="register-password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-primary/50 focus-visible:border-primary/40 pr-12"
                          {...registerForm.register('password')}
                          disabled={isRegistering}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-12 w-12 hover:bg-transparent text-white/40 hover:text-white/70"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      {registerForm.formState.errors.password && (
                        <p className="text-xs text-red-400">{registerForm.formState.errors.password.message}</p>
                      )}
                      <p className="text-xs text-white/30">8+ chars with uppercase, lowercase & number</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="register-confirm-password" className="text-white/70 text-sm">Confirm Password</Label>
                      <div className="relative">
                        <Input
                          id="register-confirm-password"
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-primary/50 focus-visible:border-primary/40 pr-12"
                          {...registerForm.register('confirmPassword')}
                          disabled={isRegistering}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-12 w-12 hover:bg-transparent text-white/40 hover:text-white/70"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      {registerForm.formState.errors.confirmPassword && (
                        <p className="text-xs text-red-400">{registerForm.formState.errors.confirmPassword.message}</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-12 font-semibold text-white border-0 shadow-lg"
                      style={{ background: 'linear-gradient(135deg, hsl(217 91% 50%), hsl(262 83% 55%))', boxShadow: '0 8px 32px hsl(217 91% 50% / 0.3)' }}
                      disabled={isRegistering}
                    >
                      {isRegistering && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      <UserPlus className="mr-2 h-4 w-4" />
                      Create Account
                    </Button>
                  </form>

                  <div className="rounded-lg p-3 border border-white/5 bg-white/5">
                    <p className="text-xs text-white/40">
                      <strong className="text-white/60">Note:</strong> After registration, a school administrator will assign you to a school.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Frosted divider */}
              <div className="my-5 relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full h-px" style={{ background: 'linear-gradient(90deg, transparent, hsl(220 20% 30%), transparent)' }} />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-3 text-[10px] uppercase tracking-widest" style={{ color: 'hsl(220 15% 40%)', background: 'hsl(228 35% 10%)' }}>or</span>
                </div>
              </div>

              {/* Demo Access Toggle Button */}
              <button
                onClick={handleToggleCredentials}
                className="w-full group relative overflow-hidden rounded-xl p-[1px] transition-all duration-500"
                style={{
                  background: showCredentials
                    ? 'linear-gradient(135deg, hsl(45 80% 50% / 0.5), hsl(217 91% 55% / 0.5))'
                    : 'linear-gradient(135deg, hsl(45 80% 50% / 0.3), hsl(217 91% 55% / 0.3))',
                }}
              >
                {/* Shimmer animation overlay */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: 'linear-gradient(90deg, transparent 0%, hsl(45 80% 60% / 0.15) 50%, transparent 100%)',
                    animation: 'shimmer 2s infinite',
                  }}
                />
                <div className="relative rounded-xl px-4 py-3 flex items-center justify-center gap-3" style={{ background: 'hsl(228 35% 11%)' }}>
                  <Crown className="h-4 w-4 shrink-0" style={{ color: 'hsl(45 80% 60%)' }} />
                  <span className="text-sm font-medium" style={{ color: 'hsl(45 80% 70%)' }}>Demo Access</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 transition-transform duration-300"
                    style={{
                      color: 'hsl(45 80% 55%)',
                      transform: showCredentials ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                  />
                </div>
              </button>

              <div className="mt-4 text-center">
                <Button
                  variant="link"
                  className="text-sm text-white/40 hover:text-white/70"
                  onClick={() => navigate('/')}
                >
                  ← Back to Home
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Demo Credentials Panel */}
        <div
          ref={credentialsRef}
          className="w-full max-w-3xl overflow-hidden transition-all duration-500 ease-in-out"
          style={{
            maxHeight: showCredentials ? '1200px' : '0px',
            opacity: showCredentials ? 1 : 0,
            marginTop: showCredentials ? '2rem' : '0',
          }}
        >
          <div className="animate-fade-in">
            {/* Header with seed button */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Quick Access Credentials</h2>
                <p className="text-xs mt-1" style={{ color: 'hsl(220 15% 50%)' }}>Click any card to auto-fill login</p>
              </div>
              <Button
                onClick={() => seedDemoUsers()}
                disabled={isSeeding || usersSeeded}
                size="sm"
                className="gap-2 border border-white/10 text-white hover:bg-white/10"
                variant="outline"
                style={usersSeeded ? {} : { background: 'linear-gradient(135deg, hsl(217 91% 50% / 0.2), hsl(262 83% 55% / 0.2))' }}
              >
                {isSeeding ? (
                  <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Creating...</>
                ) : usersSeeded ? (
                  <><Check className="h-3.5 w-3.5 text-emerald-400" /> Ready</>
                ) : (
                  <><Wand2 className="h-3.5 w-3.5" /> Setup Demo Users</>
                )}
              </Button>
            </div>

            {/* Credential Cards Grid — 3 columns max */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {portalCredentials.map((cred) => (
                <div
                  key={cred.portal}
                  className={`group/card cursor-pointer rounded-xl border p-4 transition-all duration-300 hover:scale-[1.02] ${
                    selectedCredential === cred.portal
                      ? 'border-primary/50 shadow-lg'
                      : 'border-white/5 hover:border-white/15'
                  }`}
                  style={{
                    background: selectedCredential === cred.portal
                      ? 'linear-gradient(135deg, hsl(217 91% 50% / 0.12), hsl(262 83% 55% / 0.08))'
                      : 'hsl(228 30% 12% / 0.6)',
                    boxShadow: selectedCredential === cred.portal ? '0 0 24px hsl(217 91% 55% / 0.15)' : 'none',
                  }}
                  onClick={() => fillCredentials(cred.email, cred.password, cred.portal)}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{cred.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm text-white/90">{cred.portal}</h3>
                      {selectedCredential === cred.portal && (
                        <Badge className="text-[9px] h-4 mt-0.5 bg-primary/20 text-primary border-primary/30">Selected</Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-white/5">
                    {/* Email row */}
                    <div className="flex items-center justify-between gap-1">
                      <code className="text-[10px] px-2 py-1 rounded truncate flex-1 text-left text-white/50 bg-white/5">
                        {cred.email.split('@')[0]}@…
                      </code>
                      <button
                        className="shrink-0 p-1 rounded text-white/30 hover:text-white/70 transition-colors"
                        onClick={(e) => handleCopy(cred.email, `${cred.portal}-email`, e)}
                      >
                        {copiedField === `${cred.portal}-email` ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                    {/* Password row — masked */}
                    <div className="flex items-center justify-between gap-1">
                      <code className="text-[10px] px-2 py-1 rounded truncate flex-1 text-left text-white/50 bg-white/5 font-mono">
                        {revealedPasswords.has(cred.portal) ? cred.password : '••••••••••'}
                      </code>
                      <div className="flex items-center shrink-0">
                        <button
                          className="p-1 rounded text-white/30 hover:text-white/70 transition-colors"
                          onClick={(e) => togglePasswordReveal(cred.portal, e)}
                          title={revealedPasswords.has(cred.portal) ? 'Hide password' : 'Show password'}
                        >
                          {revealedPasswords.has(cred.portal) ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </button>
                        <button
                          className="p-1 rounded text-white/30 hover:text-white/70 transition-colors"
                          onClick={(e) => handleCopy(cred.password, `${cred.portal}-password`, e)}
                        >
                          {copiedField === `${cred.portal}-password` ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Info box */}
            <div className="mt-6 p-4 rounded-xl border" style={{ borderColor: 'hsl(45 60% 40% / 0.2)', background: 'hsl(45 60% 40% / 0.05)' }}>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg shrink-0" style={{ background: 'hsl(45 60% 50% / 0.1)' }}>
                  <KeyRound className="h-4 w-4" style={{ color: 'hsl(45 60% 55%)' }} />
                </div>
                <div>
                  <h4 className="font-medium text-sm" style={{ color: 'hsl(45 60% 65%)' }}>Demo Credentials</h4>
                  <p className="text-xs mt-1" style={{ color: 'hsl(220 15% 45%)' }}>
                    These are test accounts for demonstration. Click any card to auto-fill the login form above.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs mt-10" style={{ color: 'hsl(220 15% 35%)' }}>
          © 2026 iSOS School Management System. All rights reserved.
        </p>
      </div>

      {/* Shimmer keyframes */}
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}

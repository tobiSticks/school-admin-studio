/**
 * Tenant Login Page
 * Secure authentication for school users using Lovable Cloud
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Building2, Eye, EyeOff, Loader2, AlertCircle, UserPlus, Copy, Check, KeyRound, Sparkles, Wand2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useTenantAuth } from '../contexts/TenantAuthContext';
import { toast } from 'sonner';

// Demo credentials for all portals with icons
const portalCredentials = [
  { portal: 'Parent', email: 'parent@demo.com', password: 'parent123', color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-500/10', textColor: 'text-blue-600' },
  { portal: 'Student', email: 'student@demo.com', password: 'student123', color: 'from-green-500 to-green-600', bgColor: 'bg-green-500/10', textColor: 'text-green-600' },
  { portal: 'Teacher', email: 'teacher@demo.com', password: 'teacher123', color: 'from-purple-500 to-purple-600', bgColor: 'bg-purple-500/10', textColor: 'text-purple-600' },
  { portal: 'Librarian', email: 'librarian@demo.com', password: 'librarian123', color: 'from-amber-500 to-amber-600', bgColor: 'bg-amber-500/10', textColor: 'text-amber-600' },
  { portal: 'Bursar', email: 'bursar@demo.com', password: 'bursar123', color: 'from-red-500 to-red-600', bgColor: 'bg-red-500/10', textColor: 'text-red-600' },
  { portal: 'Accountant', email: 'accountant@demo.com', password: 'accountant123', color: 'from-teal-500 to-teal-600', bgColor: 'bg-teal-500/10', textColor: 'text-teal-600' },
  { portal: 'HOD', email: 'hod@demo.com', password: 'hod123456', color: 'from-indigo-500 to-indigo-600', bgColor: 'bg-indigo-500/10', textColor: 'text-indigo-600' },
  { portal: 'Principal', email: 'principal@demo.com', password: 'principal123', color: 'from-pink-500 to-pink-600', bgColor: 'bg-pink-500/10', textColor: 'text-pink-600' },
  { portal: 'Vice Principal', email: 'viceprincipal@demo.com', password: 'viceprincipal123', color: 'from-rose-500 to-rose-600', bgColor: 'bg-rose-500/10', textColor: 'text-rose-600' },
  { portal: 'Admin', email: 'admin@demo.com', password: 'admin123', color: 'from-orange-500 to-orange-600', bgColor: 'bg-orange-500/10', textColor: 'text-orange-600' },
  { portal: 'HR', email: 'hr@demo.com', password: 'hr123456', color: 'from-cyan-500 to-cyan-600', bgColor: 'bg-cyan-500/10', textColor: 'text-cyan-600' },
  { portal: 'Exam Officer', email: 'examofficer@demo.com', password: 'examofficer123', color: 'from-lime-500 to-lime-600', bgColor: 'bg-lime-500/10', textColor: 'text-lime-600' },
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
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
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
        if (!options.silent) {
          toast.success('Demo users created successfully!', {
            description: 'You can now login with any of the demo credentials',
          });
        }
        return true;
      }

      if (!options.silent) {
        toast.error('Failed to create demo users', { description: data?.error || 'Unknown error' });
      }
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
    toast.success(`${portal} credentials applied`, {
      description: 'Click Sign In to continue',
    });
  };

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onLoginSubmit = async (data: LoginFormData) => {
    setError(null);

    const firstAttempt = await login(data.email, data.password);
    if (firstAttempt.success) {
      navigate('/tenant');
      return;
    }

    const isInvalidCreds = (firstAttempt.error ?? '').toLowerCase().includes('invalid login credentials');
    const isDemoEmail = data.email.toLowerCase().endsWith('@demo.com');

    // If a demo account hasn't been seeded yet, seed it automatically once and retry.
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

    const result = await registerUser({
      email: data.email,
      password: data.password,
      fullName: data.fullName,
    });

    if (result.success) {
      setSuccess('Registration successful! You can now log in with your credentials.');
      registerForm.reset();
    } else {
      setError(result.error || 'Registration failed. Please try again.');
    }

    setIsRegistering(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative min-h-screen flex flex-col items-center justify-start py-8 px-4">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary via-blue-600 to-indigo-600 mb-4 shadow-xl shadow-primary/25">
            <Building2 className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            School Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">iSOS School Management System</p>
        </div>

        {/* Login Card */}
        <Card className="w-full max-w-md border-0 shadow-2xl shadow-black/5 bg-card/80 backdrop-blur-xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-xl font-semibold">Welcome back</CardTitle>
            <CardDescription>
              Sign in to access your school dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="mb-4 border-green-500/50 bg-green-500/10">
                <Check className="h-4 w-4 text-green-500" />
                <AlertDescription className="text-green-700 dark:text-green-400">{success}</AlertDescription>
              </Alert>
            )}

            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="login">Sign In</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4">
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email Address</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="user@school.edu"
                      className="h-11"
                      {...loginForm.register('email')}
                      disabled={isLoading}
                    />
                    {loginForm.formState.errors.email && (
                      <p className="text-xs text-destructive">{loginForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="h-11 pr-10"
                        {...loginForm.register('password')}
                        disabled={isLoading}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-11 w-11 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {loginForm.formState.errors.password && (
                      <p className="text-xs text-destructive">{loginForm.formState.errors.password.message}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full h-11 font-medium" disabled={isLoading || isSeeding}>
                    {(isLoading || isSeeding) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSeeding ? 'Creating Demo Users…' : 'Sign In'}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="space-y-4">
                <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-name">Full Name</Label>
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="John Doe"
                      className="h-11"
                      {...registerForm.register('fullName')}
                      disabled={isRegistering}
                    />
                    {registerForm.formState.errors.fullName && (
                      <p className="text-xs text-destructive">{registerForm.formState.errors.fullName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email Address</Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="user@school.edu"
                      className="h-11"
                      {...registerForm.register('email')}
                      disabled={isRegistering}
                    />
                    {registerForm.formState.errors.email && (
                      <p className="text-xs text-destructive">{registerForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="register-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="h-11 pr-10"
                        {...registerForm.register('password')}
                        disabled={isRegistering}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-11 w-11 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {registerForm.formState.errors.password && (
                      <p className="text-xs text-destructive">{registerForm.formState.errors.password.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      8+ characters with uppercase, lowercase, and number
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Input
                        id="register-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="h-11 pr-10"
                        {...registerForm.register('confirmPassword')}
                        disabled={isRegistering}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-11 w-11 hover:bg-transparent"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {registerForm.formState.errors.confirmPassword && (
                      <p className="text-xs text-destructive">{registerForm.formState.errors.confirmPassword.message}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full h-11 font-medium" disabled={isRegistering}>
                    {isRegistering && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    <UserPlus className="mr-2 h-4 w-4" />
                    Create Account
                  </Button>
                </form>

                <div className="bg-muted/50 p-3 rounded-lg border">
                  <p className="text-xs text-muted-foreground">
                    <strong>Note:</strong> After registration, a school administrator will need to 
                    assign you to a school before you can access school-specific features.
                  </p>
                </div>
              </TabsContent>
            </Tabs>

            <div className="mt-4 text-center">
              <Button
                variant="link"
                className="text-sm text-muted-foreground"
                onClick={() => navigate('/')}
              >
                ← Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Demo Credentials Section */}
        <div className="w-full max-w-4xl mt-10">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-3">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-medium">Demo Mode</span>
            </div>
            <h2 className="text-xl font-semibold text-foreground">Quick Access Credentials</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Click any card to auto-fill login credentials
            </p>
            
            {/* Setup Demo Users Button */}
            <Button
              onClick={() => seedDemoUsers()}
              disabled={isSeeding || usersSeeded}
              className="mt-4 gap-2"
              variant={usersSeeded ? "outline" : "default"}
            >
              {isSeeding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Demo Users...
                </>
              ) : usersSeeded ? (
                <>
                  <Check className="h-4 w-4 text-green-500" />
                  Demo Users Ready
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  Setup Demo Users (First Time)
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {portalCredentials.map((cred) => (
              <Card
                key={cred.portal}
                className={`group cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg border-2 ${
                  selectedCredential === cred.portal 
                    ? 'border-primary shadow-lg ring-2 ring-primary/20' 
                    : 'border-transparent hover:border-primary/30'
                }`}
                onClick={() => fillCredentials(cred.email, cred.password, cred.portal)}
              >
                <CardContent className="p-3">
                  <div className="flex flex-col items-center text-center space-y-2">
                    {/* Avatar/Icon */}
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cred.color} flex items-center justify-center shadow-sm`}>
                      <span className="text-white font-bold text-sm">
                        {cred.portal.charAt(0)}
                      </span>
                    </div>
                    
                    {/* Portal Name */}
                    <div>
                      <h3 className="font-semibold text-xs">{cred.portal}</h3>
                    </div>

                    {/* Credentials on hover */}
                    <div className="w-full space-y-1 pt-1 border-t">
                      <div className="flex items-center justify-between gap-1">
                        <code className="text-[9px] bg-muted px-1 py-0.5 rounded truncate flex-1 text-left">
                          {cred.email.split('@')[0]}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 shrink-0"
                          onClick={(e) => handleCopy(cred.email, `${cred.portal}-email`, e)}
                        >
                          {copiedField === `${cred.portal}-email` ? (
                            <Check className="h-2.5 w-2.5 text-green-500" />
                          ) : (
                            <Copy className="h-2.5 w-2.5" />
                          )}
                        </Button>
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <code className="text-[9px] bg-muted px-1 py-0.5 rounded truncate flex-1 text-left">
                          {cred.password}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 shrink-0"
                          onClick={(e) => handleCopy(cred.password, `${cred.portal}-password`, e)}
                        >
                          {copiedField === `${cred.portal}-password` ? (
                            <Check className="h-2.5 w-2.5 text-green-500" />
                          ) : (
                            <Copy className="h-2.5 w-2.5" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Selected indicator */}
                    {selectedCredential === cred.portal && (
                      <Badge variant="default" className="text-[10px] h-5">
                        Selected
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Info box */}
          <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 border border-amber-500/20">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-500/20">
                <KeyRound className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <h4 className="font-medium text-sm text-amber-800 dark:text-amber-400">Demo Credentials</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  These are test accounts for demonstration purposes. Click any portal card above to quickly fill in the login form, 
                  then click "Sign In" to access that portal's dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-8">
          © 2024 iSOS School Management System. All rights reserved.
        </p>
      </div>
    </div>
  );
}
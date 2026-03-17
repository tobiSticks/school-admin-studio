/**
 * Portal Login Page Component
 * Unified login page for all user portals with demo credentials display
 */

import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { z } from 'zod';
import { useUserPortalAuth, PortalRole } from '../contexts/UserPortalAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, LogIn, UserPlus, Eye, EyeOff, GraduationCap, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

// Validation schemas
const loginSchema = z.object({
  email: z.string().trim().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

const registerSchema = z.object({
  fullName: z.string().trim().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().trim().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Portal display names and demo credentials
const portalConfig: Record<PortalRole, { name: string; email: string; password: string; color: string }> = {
  parent: { name: 'Parent Portal', email: 'parent@demo.com', password: 'PW3450dgT@#', color: 'bg-blue-500' },
  student: { name: 'Student Portal', email: 'student@demo.com', password: 'PW3450dgT@#', color: 'bg-green-500' },
  teacher: { name: 'Teacher Portal', email: 'teacher@demo.com', password: 'PW3450dgT@#', color: 'bg-purple-500' },
  librarian: { name: 'Librarian Portal', email: 'librarian@demo.com', password: 'PW3450dgT@#', color: 'bg-amber-500' },
  bursar: { name: 'Bursar Portal', email: 'bursar@demo.com', password: 'PW3450dgT@#', color: 'bg-red-500' },
  accountant: { name: 'Accountant Portal', email: 'accountant@demo.com', password: 'PW3450dgT@#', color: 'bg-teal-500' },
  hod: { name: 'HOD Portal', email: 'hod@demo.com', password: 'PW3450dgT@#', color: 'bg-indigo-500' },
  principal: { name: 'Principal Portal', email: 'principal@demo.com', password: 'PW3450dgT@#', color: 'bg-pink-500' },
  vice_principal: { name: 'Vice Principal Portal', email: 'viceprincipal@demo.com', password: 'PW3450dgT@#', color: 'bg-rose-500' },
  admin: { name: 'Admin Portal', email: 'admin@demo.com', password: 'PW3450dgT@#', color: 'bg-orange-500' },
  hr: { name: 'HR Portal', email: 'hr@demo.com', password: 'PW3450dgT@#', color: 'bg-cyan-500' },
  examination_officer: { name: 'Examination Officer Portal', email: 'examofficer@demo.com', password: 'PW3450dgT@#', color: 'bg-lime-500' },
  ministry_of_education: { name: 'Ministry of Education Portal', email: 'ministry@demo.com', password: 'PW3450dgT@#', color: 'bg-violet-500' },
};

const portalPaths: Record<PortalRole, string> = {
  parent: '/communication/parent-portal',
  student: '/communication/student-portal',
  teacher: '/communication/teacher-portal',
  librarian: '/academic/library',
  bursar: '/finance/bursar-portal',
  accountant: '/finance/accountant-portal',
  hod: '/admin/principal-portal',
  principal: '/admin/principal-portal',
  vice_principal: '/admin/vice-principal-portal',
  admin: '/admin/admissions-portal',
  hr: '/admin/hr-portal',
  examination_officer: '/admin/examination-officer-portal',
  ministry_of_education: '/admin/ministry-portal',
};

export const PortalLoginPage = () => {
  const { portalType } = useParams<{ portalType: string }>();
  const portal = (portalType as PortalRole) || 'student';
  const config = portalConfig[portal] || portalConfig.student;
  
  const navigate = useNavigate();
  const { login, register, isLoading } = useUserPortalAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');

  const handleCopy = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = loginSchema.safeParse({ email: loginEmail, password: loginPassword });
    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }

    const result = await login(loginEmail, loginPassword, portal);
    if (result.success) {
      toast.success(`Welcome to ${config.name}!`);
      navigate(portalPaths[portal] || '/');
    } else {
      setError(result.error || 'Login failed');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = registerSchema.safeParse({
      fullName: registerName,
      email: registerEmail,
      password: registerPassword,
      confirmPassword: registerConfirmPassword,
    });

    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }

    const result = await register({
      fullName: registerName,
      email: registerEmail,
      password: registerPassword,
      portalRole: portal,
    });

    if (result.success) {
      toast.success('Registration successful! Please check your email to confirm your account.');
      setActiveTab('login');
    } else {
      setError(result.error || 'Registration failed');
    }
  };

  const fillDemoCredentials = () => {
    setLoginEmail(config.email);
    setLoginPassword(config.password);
    toast.info('Demo credentials filled');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${config.color} text-white mb-4`}>
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold">{config.name}</h1>
          <p className="text-muted-foreground">Sign in to access your portal</p>
        </div>

        {/* Demo Credentials Card */}
        <Card className="border-dashed border-2 border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Demo Credentials
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Email:</span>
              <div className="flex items-center gap-2">
                <code className="bg-muted px-2 py-1 rounded">{config.email}</code>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6"
                  onClick={() => handleCopy(config.email, 'email')}
                >
                  {copiedField === 'email' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Password:</span>
              <div className="flex items-center gap-2">
                <code className="bg-muted px-2 py-1 rounded">{config.password}</code>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6"
                  onClick={() => handleCopy(config.password, 'password')}
                >
                  {copiedField === 'password' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                </Button>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-2"
              onClick={fillDemoCredentials}
            >
              Use Demo Credentials
            </Button>
          </CardContent>
        </Card>

        {/* Auth Card */}
        <Card>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'login' | 'register')}>
            <CardHeader>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login" className="gap-2">
                  <LogIn className="h-4 w-4" />
                  Login
                </TabsTrigger>
                <TabsTrigger value="register" className="gap-2">
                  <UserPlus className="h-4 w-4" />
                  Register
                </TabsTrigger>
              </TabsList>
            </CardHeader>

            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <TabsContent value="login" className="mt-0">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="Enter your email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        <LogIn className="mr-2 h-4 w-4" />
                        Sign In
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="mt-0">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-name">Full Name</Label>
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="Enter your full name"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      required
                      autoComplete="name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email</Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="Enter your email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="register-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create a password"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        required
                        autoComplete="new-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-confirm">Confirm Password</Label>
                    <Input
                      id="register-confirm"
                      type="password"
                      placeholder="Confirm your password"
                      value={registerConfirmPassword}
                      onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      <>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Create Account
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </CardContent>

            <CardFooter className="flex flex-col gap-2 text-center text-sm text-muted-foreground">
              <Link to="/" className="hover:text-primary underline-offset-4 hover:underline">
                ← Back to Home
              </Link>
            </CardFooter>
          </Tabs>
        </Card>

        {/* Other Portals */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Other Portals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Object.entries(portalConfig)
                .filter(([key]) => key !== portal)
                .slice(0, 6)
                .map(([key, value]) => (
                  <Link
                    key={key}
                    to={`/portal/${key}/login`}
                    className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                  >
                    {value.name.replace(' Portal', '')}
                  </Link>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

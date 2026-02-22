import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  UserPlus, Users, Shield, Eye, EyeOff, Loader2, Search,
  CheckCircle2, XCircle, Mail, User, Lock, Building2, BadgeCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PORTAL_ROLES = [
  { value: "parent", label: "Parent", icon: "👨‍👩‍👧", color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
  { value: "teacher", label: "Teacher", icon: "👩‍🏫", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
  { value: "librarian", label: "Librarian", icon: "📚", color: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" },
  { value: "bursar", label: "Bursar", icon: "💰", color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200" },
  { value: "accountant", label: "Accountant", icon: "📊", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200" },
  { value: "hod", label: "Head of Department", icon: "🎓", color: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200" },
  { value: "principal", label: "Principal", icon: "🏫", color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
  { value: "admin", label: "Admin", icon: "⚙️", color: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200" },
  { value: "hr", label: "HR Officer", icon: "👥", color: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200" },
  { value: "examination_officer", label: "Examination Officer", icon: "📝", color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" },
  { value: "vice_principal", label: "Vice Principal", icon: "🏛️", color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200" },
] as const;

const registrationSchema = z.object({
  full_name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
  portal_role: z.string().min(1, "Please select a role"),
  school_id: z.string().optional(),
});

type RegistrationForm = z.infer<typeof registrationSchema>;

export default function UserRegistration() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const queryClient = useQueryClient();

  const form = useForm<RegistrationForm>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { full_name: "", email: "", password: "", portal_role: "", school_id: "" },
  });

  // Fetch schools for assignment
  const { data: schools = [] } = useQuery({
    queryKey: ["schools-for-registration"],
    queryFn: async () => {
      const { data, error } = await supabase.from("schools").select("id, name, slug");
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch registered portal users
  const { data: registeredUsers = [], isLoading: usersLoading } = useQuery({
    queryKey: ["registered-portal-users"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_portal_roles")
        .select(`
          id,
          portal_role,
          school_id,
          created_at,
          user_id
        `);
      if (error) throw error;

      // Fetch profiles for these users
      const userIds = [...new Set((data || []).map((r) => r.user_id))];
      if (userIds.length === 0) return [];

      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, email, avatar_url")
        .in("user_id", userIds);

      const { data: schoolsData } = await supabase
        .from("schools")
        .select("id, name");

      const profileMap = new Map((profiles || []).map((p) => [p.user_id, p]));
      const schoolMap = new Map((schoolsData || []).map((s) => [s.id, s.name]));

      return (data || []).map((role) => ({
        ...role,
        profile: profileMap.get(role.user_id),
        school_name: role.school_id ? schoolMap.get(role.school_id) : null,
      }));
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (values: RegistrationForm) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("You must be logged in");

      const response = await supabase.functions.invoke("register-user", {
        body: {
          email: values.email,
          password: values.password,
          full_name: values.full_name,
          portal_role: values.portal_role,
          school_id: values.school_id || null,
        },
      });

      if (response.error) throw new Error(response.error.message);
      if (response.data?.error) throw new Error(response.data.error);
      return response.data;
    },
    onSuccess: () => {
      toast.success("User registered successfully!");
      queryClient.invalidateQueries({ queryKey: ["registered-portal-users"] });
      form.reset();
      setDialogOpen(false);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to register user");
    },
  });

  const onSubmit = (values: RegistrationForm) => {
    registerMutation.mutate(values);
  };

  const filteredUsers = registeredUsers.filter((u) => {
    const matchesSearch =
      !searchTerm ||
      u.profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.profile?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || u.portal_role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleMeta = (role: string) =>
    PORTAL_ROLES.find((r) => r.value === role) || { label: role, icon: "👤", color: "bg-muted text-muted-foreground" };

  // Stats
  const totalUsers = registeredUsers.length;
  const roleBreakdown = PORTAL_ROLES.map((r) => ({
    ...r,
    count: registeredUsers.filter((u) => u.portal_role === r.value).length,
  })).filter((r) => r.count > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">User Registration</h1>
          <p className="text-muted-foreground">Create and manage portal accounts for staff and parents</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2">
              <UserPlus className="h-5 w-5" />
              Register New User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[520px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" />
                Register New Portal User
              </DialogTitle>
              <DialogDescription>
                Create an account and assign a portal role. The user will be able to log in immediately.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> Full Name</FormLabel>
                      <FormControl><Input placeholder="e.g. Adebayo Johnson" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> Email Address</FormLabel>
                      <FormControl><Input type="email" placeholder="user@school.edu.ng" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input type={showPassword ? "text" : "password"} placeholder="Min. 8 characters" {...field} />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </FormControl>
                      <FormDescription>Minimum 8 characters required</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="portal_role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" /> Portal Role</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select a portal role" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PORTAL_ROLES.map((role) => (
                            <SelectItem key={role.value} value={role.value}>
                              <span className="flex items-center gap-2">
                                <span>{role.icon}</span>
                                <span>{role.label}</span>
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="school_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" /> Assign to School</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select a school (optional)" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {schools.map((school) => (
                            <SelectItem key={school.id} value={school.id}>{school.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>Assign this user to a specific school</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full gap-2" disabled={registerMutation.isPending}>
                  {registerMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Registering...</>
                  ) : (
                    <><BadgeCheck className="h-4 w-4" /> Register User</>
                  )}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Registered</CardDescription>
            <CardTitle className="text-3xl">{totalUsers}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Portal users (excl. students)</p>
          </CardContent>
        </Card>
        {roleBreakdown.slice(0, 3).map((r) => (
          <Card key={r.value}>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <span>{r.icon}</span> {r.label}s
              </CardDescription>
              <CardTitle className="text-3xl">{r.count}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Active accounts</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Users Table */}
      <Tabs defaultValue="all" className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="all">All Users</TabsTrigger>
            <TabsTrigger value="recent">Recently Added</TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                className="pl-9 w-[250px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {PORTAL_ROLES.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.icon} {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="all">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Portal Role</TableHead>
                    <TableHead>School</TableHead>
                    <TableHead>Registered</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ) : filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {searchTerm || roleFilter !== "all" ? "No users match your filters" : "No portal users registered yet. Click 'Register New User' to get started."}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((u) => {
                      const roleMeta = getRoleMeta(u.portal_role);
                      return (
                        <TableRow key={u.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm">
                                {u.profile?.full_name?.charAt(0)?.toUpperCase() || "?"}
                              </div>
                              {u.profile?.full_name || "—"}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{u.profile?.email || "—"}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={`${roleMeta.color} gap-1`}>
                              {roleMeta.icon} {roleMeta.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{u.school_name || "—"}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {new Date(u.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="gap-1 text-emerald-600 border-emerald-200 bg-emerald-50 dark:bg-emerald-950 dark:border-emerald-800">
                              <CheckCircle2 className="h-3 w-3" /> Active
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Portal Role</TableHead>
                    <TableHead>School</TableHead>
                    <TableHead>Registered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers
                    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                    .slice(0, 10)
                    .map((u) => {
                      const roleMeta = getRoleMeta(u.portal_role);
                      return (
                        <TableRow key={u.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm">
                                {u.profile?.full_name?.charAt(0)?.toUpperCase() || "?"}
                              </div>
                              {u.profile?.full_name || "—"}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{u.profile?.email || "—"}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={`${roleMeta.color} gap-1`}>
                              {roleMeta.icon} {roleMeta.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{u.school_name || "—"}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {new Date(u.created_at).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Role Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Available Portal Roles</CardTitle>
          <CardDescription>Roles that can be assigned during registration (Student excluded)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {PORTAL_ROLES.map((role) => (
              <Badge key={role.value} variant="secondary" className={`${role.color} gap-1 text-sm py-1.5 px-3`}>
                {role.icon} {role.label}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

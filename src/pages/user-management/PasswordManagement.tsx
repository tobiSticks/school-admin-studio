import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { KeyRound, Search, Eye, EyeOff, Copy, Check, RefreshCw, Lock, ShieldCheck, Users, Clock } from "lucide-react";
import { Constants } from "@/integrations/supabase/types";
import { formatDistanceToNow, format } from "date-fns";

const PORTAL_ROLES = Constants.public.Enums.portal_role;

const ROLE_LABELS: Record<string, string> = {
  parent: "Parent",
  student: "Student",
  teacher: "Teacher",
  librarian: "Librarian",
  bursar: "Bursar",
  accountant: "Accountant",
  hod: "Head of Dept",
  principal: "Principal",
  admin: "Admin",
  hr: "HR Officer",
  examination_officer: "Exam Officer",
  vice_principal: "Vice Principal",
};

const ROLE_COLORS: Record<string, string> = {
  parent: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  student: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  teacher: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  librarian: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  bursar: "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200",
  accountant: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
  hod: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  principal: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  admin: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  hr: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
  examination_officer: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
  vice_principal: "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900 dark:text-fuchsia-200",
};

interface PortalUser {
  user_id: string;
  portal_role: string;
  email: string | null;
  full_name: string | null;
}

export default function PasswordManagement() {
  const { toast } = useToast();
  const [users, setUsers] = useState<PortalUser[]>([]);
  const [passwordLogs, setPasswordLogs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<PortalUser | null>(null);
  const [dialogMode, setDialogMode] = useState<"set" | "generate" | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchPasswordLogs();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Fetch portal roles with profile info
      const { data: portalRoles, error } = await supabase
        .from("user_portal_roles")
        .select("user_id, portal_role");

      if (error) throw error;

      // Get unique user IDs
      const userIds = [...new Set(portalRoles?.map((r) => r.user_id) || [])];

      // Fetch profiles for these users
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, email, full_name")
        .in("user_id", userIds);

      const profileMap = new Map(profiles?.map((p) => [p.user_id, p]) || []);

      // Merge: one entry per user_id + role combination
      const merged: PortalUser[] = (portalRoles || []).map((r) => {
        const profile = profileMap.get(r.user_id);
        return {
          user_id: r.user_id,
          portal_role: r.portal_role,
          email: profile?.email || null,
          full_name: profile?.full_name || null,
        };
      });

      // Deduplicate by user_id, aggregate roles
      const userMap = new Map<string, PortalUser & { roles: string[] }>();
      for (const m of merged) {
        const existing = userMap.get(m.user_id);
        if (existing) {
          existing.roles.push(m.portal_role);
        } else {
          userMap.set(m.user_id, { ...m, roles: [m.portal_role] });
        }
      }

      // Flatten back - keep one row per user but store all roles
      setUsers(
        Array.from(userMap.values()).map((u) => ({
          user_id: u.user_id,
          portal_role: u.roles.join(","),
          email: u.email,
          full_name: u.full_name,
        }))
      );
    } catch (err: any) {
      toast({ title: "Error loading users", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fetchPasswordLogs = async () => {
    try {
      const { data, error } = await supabase
        .from("password_change_logs")
        .select("target_user_id, changed_at, change_type")
        .order("changed_at", { ascending: false });

      if (error) throw error;

      const logMap: Record<string, string> = {};
      for (const log of data || []) {
        if (!logMap[log.target_user_id]) {
          logMap[log.target_user_id] = log.changed_at;
        }
      }
      setPasswordLogs(logMap);
    } catch {
      // Non-critical
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !searchQuery ||
      u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || u.portal_role.split(",").includes(roleFilter);
    return matchesSearch && matchesRole;
  });

  const openSetPassword = (user: PortalUser) => {
    setSelectedUser(user);
    setDialogMode("set");
    setNewPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setTempPassword(null);
  };

  const openGeneratePassword = (user: PortalUser) => {
    setSelectedUser(user);
    setDialogMode("generate");
    setTempPassword(null);
    setCopied(false);
  };

  const handleSetPassword = async () => {
    if (!selectedUser) return;
    if (newPassword.length < 8) {
      toast({ title: "Password too short", description: "Minimum 8 characters required", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Passwords don't match", variant: "destructive" });
      return;
    }

    setProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("manage-password", {
        body: { action: "set_password", target_user_id: selectedUser.user_id, new_password: newPassword },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast({ title: "Password Updated", description: `Password set for ${selectedUser.full_name || selectedUser.email}` });
      fetchPasswordLogs();
      setDialogMode(null);
    } catch (err: any) {
      toast({ title: "Failed to set password", description: err.message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  const handleGeneratePassword = async () => {
    if (!selectedUser) return;
    setProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("manage-password", {
        body: { action: "generate_temp_password", target_user_id: selectedUser.user_id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setTempPassword(data.temp_password);
      toast({ title: "Temporary Password Generated", description: "Copy it now — it won't be shown again." });
      fetchPasswordLogs();
    } catch (err: any) {
      toast({ title: "Failed to generate password", description: err.message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getRoles = (roleStr: string) => roleStr.split(",");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <KeyRound className="h-7 w-7 text-primary" />
          Password Management
        </h1>
        <p className="text-muted-foreground mt-1">
          Set or reset passwords for all portal users across every role
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">{users.length}</p>
              <p className="text-xs text-muted-foreground">Total Users</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-2xl font-bold">{PORTAL_ROLES.length}</p>
              <p className="text-xs text-muted-foreground">Portal Roles</p>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-2 sm:col-span-2">
          <CardContent className="p-4 flex items-center gap-3">
            <Lock className="h-8 w-8 text-amber-600" />
            <div>
              <p className="text-sm font-medium">Admin-Controlled Passwords</p>
              <p className="text-xs text-muted-foreground">Set or generate temporary passwords for any user</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {PORTAL_ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {ROLE_LABELS[role] || role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={fetchUsers} title="Refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* User List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Portal Users ({filteredUsers.length})</CardTitle>
          <CardDescription>Click actions to set or reset a user's password</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center p-12 text-muted-foreground">
              {searchQuery || roleFilter !== "all" ? "No users match your filters" : "No portal users found"}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredUsers.map((user) => (
                <div key={user.user_id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-muted/50 transition-colors">
                  <div className="space-y-1 min-w-0">
                    <p className="font-medium text-sm truncate">{user.full_name || "Unnamed User"}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email || "No email"}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {getRoles(user.portal_role).map((role) => (
                        <span
                          key={role}
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${ROLE_COLORS[role] || "bg-muted text-muted-foreground"}`}
                        >
                          {ROLE_LABELS[role] || role}
                        </span>
                      ))}
                    </div>
                    {passwordLogs[user.user_id] ? (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1 cursor-default">
                              <Clock className="h-3 w-3" />
                              Password changed {formatDistanceToNow(new Date(passwordLogs[user.user_id]), { addSuffix: true })}
                            </p>
                          </TooltipTrigger>
                          <TooltipContent>
                            {format(new Date(passwordLogs[user.user_id]), "PPpp")}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      <p className="text-[11px] text-muted-foreground/60 flex items-center gap-1 mt-1">
                        <Clock className="h-3 w-3" />
                        No password change recorded
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" variant="outline" onClick={() => openSetPassword(user)}>
                      <Lock className="h-3.5 w-3.5 mr-1" />
                      Set Password
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openGeneratePassword(user)}>
                      <RefreshCw className="h-3.5 w-3.5 mr-1" />
                      Generate Temp
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Set Password Dialog */}
      <Dialog open={dialogMode === "set"} onOpenChange={() => setDialogMode(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Set Password
            </DialogTitle>
            <DialogDescription>
              Manually set a new password for <strong>{selectedUser?.full_name || selectedUser?.email}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">New Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Confirm Password</label>
              <Input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
              />
            </div>
            {newPassword && newPassword.length < 8 && (
              <p className="text-xs text-destructive">Password must be at least 8 characters</p>
            )}
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-xs text-destructive">Passwords do not match</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>Cancel</Button>
            <Button onClick={handleSetPassword} disabled={processing || newPassword.length < 8 || newPassword !== confirmPassword}>
              {processing ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
              Set Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Generate Temp Password Dialog */}
      <Dialog open={dialogMode === "generate"} onOpenChange={() => { setDialogMode(null); setTempPassword(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-primary" />
              Generate Temporary Password
            </DialogTitle>
            <DialogDescription>
              Generate a random temporary password for <strong>{selectedUser?.full_name || selectedUser?.email}</strong>
            </DialogDescription>
          </DialogHeader>

          {tempPassword ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-muted p-4">
                <p className="text-xs text-muted-foreground mb-2">Temporary Password (copy now):</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-lg font-mono font-bold tracking-wider break-all">{tempPassword}</code>
                  <Button size="icon" variant="outline" onClick={() => copyToClipboard(tempPassword)}>
                    {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                ⚠ This password will NOT be shown again after closing this dialog. Copy it now.
              </p>
            </div>
          ) : (
            <div className="py-4 text-center text-sm text-muted-foreground">
              Click below to generate a secure random password and apply it immediately.
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogMode(null); setTempPassword(null); }}>
              {tempPassword ? "Done" : "Cancel"}
            </Button>
            {!tempPassword && (
              <Button onClick={handleGeneratePassword} disabled={processing}>
                {processing ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
                Generate Password
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

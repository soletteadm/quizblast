import { createActor } from "@/backend";
import { useRole } from "@/hooks/useRole";
import { cn } from "@/lib/utils";
import type { Admin, User } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Shield,
  ShieldOff,
  Snowflake,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function truncatePrincipal(p: { toText: () => string }): string {
  const s = p.toText();
  return s.length <= 16 ? s : `${s.slice(0, 8)}…${s.slice(-5)}`;
}

export function UsersPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  const { role } = useRole();
  const isRoot = role === "admin";

  // User search
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  // Add user form
  const [addPrincipal, setAddPrincipal] = useState("");
  const [addNickname, setAddNickname] = useState("");
  const [addEmail, setAddEmail] = useState("");

  // Add admin form
  const [adminPrincipal, setAdminPrincipal] = useState("");
  const [adminName, setAdminName] = useState("");

  // Admins list
  const { data: admins = [], isLoading: isLoadingAdmins } = useQuery<Admin[]>({
    queryKey: ["admins"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllAdmins();
    },
    enabled: !!actor && !isFetching,
  });

  const sortedAdmins = [...admins].sort((a, b) => {
    if (a.isFrozen === b.isFrozen) return 0;
    return a.isFrozen ? 1 : -1;
  });

  const searchMutation = useMutation({
    mutationFn: async (term: string) => {
      if (!actor) throw new Error("No actor");
      return actor.searchUsers(term);
    },
    onSuccess: (users) => {
      setSearchResults(users);
      setHasSearched(true);
    },
    onError: () => toast.error("Search failed"),
  });

  const addUserMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const principal = Principal.fromText(addPrincipal.trim());
      await actor.addUser(
        principal,
        addNickname.trim(),
        addEmail.trim() || null,
      );
    },
    onSuccess: () => {
      toast.success("User added");
      setAddPrincipal("");
      setAddNickname("");
      setAddEmail("");
    },
    onError: () => toast.error("Failed to add user — check the principal ID"),
  });

  const addAdminMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const principal = Principal.fromText(adminPrincipal.trim());
      await actor.addAdmin(principal, adminName.trim());
    },
    onSuccess: () => {
      toast.success("Admin added");
      queryClient.invalidateQueries({ queryKey: ["admins"] });
      setAdminPrincipal("");
      setAdminName("");
    },
    onError: () => toast.error("Failed to add admin — check the principal ID"),
  });

  const freezeAdminMutation = useMutation({
    mutationFn: async (principal: Principal) => {
      if (!actor) throw new Error("No actor");
      await actor.freezeAdmin(principal);
    },
    onSuccess: () => {
      toast.success("Admin frozen");
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: () => toast.error("Failed to freeze admin"),
  });

  const unfreezeAdminMutation = useMutation({
    mutationFn: async (principal: Principal) => {
      if (!actor) throw new Error("No actor");
      await actor.unfreezeAdmin(principal);
    },
    onSuccess: () => {
      toast.success("Admin unfrozen");
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: () => toast.error("Failed to unfreeze admin"),
  });

  const handleFreezeToggle = (admin: Admin) => {
    if (!admin.isFrozen) {
      if (
        window.confirm(
          "Freeze this admin? They will lose admin access until unfrozen.",
        )
      ) {
        freezeAdminMutation.mutate(admin.principal as Principal);
      }
    } else {
      unfreezeAdminMutation.mutate(admin.principal as Principal);
    }
  };

  const removeAdminMutation = useMutation({
    mutationFn: async (principal: Principal) => {
      if (!actor) throw new Error("No actor");
      await actor.removeAdmin(principal);
    },
    onSuccess: () => {
      toast.success("Admin removed");
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: () => toast.error("Failed to remove admin"),
  });

  const handleSearch = () => {
    if (!searchTerm.trim()) return;
    searchMutation.mutate(searchTerm.trim());
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6 space-y-5">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Users
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Search users and manage admin access
        </p>
      </div>

      {/* Search users */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Search size={16} className="text-muted-foreground" />
          <h2 className="font-display font-bold text-foreground">
            Search Users
          </h2>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Search by name or email…"
            className="flex-1 px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm"
            data-ocid="users.search_input"
          />
          <button
            type="button"
            onClick={handleSearch}
            disabled={!searchTerm.trim() || searchMutation.isPending}
            className="px-4 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
            data-ocid="users.search_button"
          >
            {searchMutation.isPending ? (
              <div className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
            ) : (
              <Search size={16} />
            )}
          </button>
        </div>

        {hasSearched && searchResults.length === 0 && (
          <p
            className="text-muted-foreground text-sm text-center py-2"
            data-ocid="users.search_empty_state"
          >
            No users found for &ldquo;{searchTerm}&rdquo;
          </p>
        )}
        {searchResults.length > 0 && (
          <div className="space-y-2" data-ocid="users.search_results">
            {searchResults.map((user, idx) => (
              <div
                key={user.principal.toText()}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-background border border-border/50"
                data-ocid={`users.search_result.${idx + 1}`}
              >
                <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-primary text-sm font-bold shrink-0">
                  {user.nickname[0]?.toUpperCase() ?? "U"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground text-sm">
                    {user.nickname}
                  </p>
                  <p className="text-xs text-muted-foreground font-mono truncate">
                    {truncatePrincipal(user.principal)}
                    {user.email ? ` · ${user.email}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add user */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <UserPlus size={16} className="text-accent" />
          <h2 className="font-display font-bold text-foreground">Add User</h2>
        </div>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label
              htmlFor="add-principal"
              className="text-xs text-muted-foreground font-medium"
            >
              Principal ID *
            </label>
            <input
              id="add-principal"
              type="text"
              value={addPrincipal}
              onChange={(e) => setAddPrincipal(e.target.value)}
              placeholder="aaaaa-bbbbb-ccccc-…"
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth font-mono text-sm"
              data-ocid="users.add_principal_input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="add-nickname"
                className="text-xs text-muted-foreground font-medium"
              >
                Nickname *
              </label>
              <input
                id="add-nickname"
                type="text"
                value={addNickname}
                onChange={(e) => setAddNickname(e.target.value)}
                placeholder="QuizMaster99"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm"
                data-ocid="users.add_nickname_input"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="add-email"
                className="text-xs text-muted-foreground font-medium"
              >
                Email (optional)
              </label>
              <input
                id="add-email"
                type="email"
                value={addEmail}
                onChange={(e) => setAddEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm"
                data-ocid="users.add_email_input"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => addUserMutation.mutate()}
            disabled={
              addUserMutation.isPending ||
              !addPrincipal.trim() ||
              !addNickname.trim()
            }
            className={cn(
              "w-full min-h-12 flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-smooth",
            )}
            data-ocid="users.add_submit_button"
          >
            <UserPlus size={15} />
            {addUserMutation.isPending ? "Adding…" : "Add User"}
          </button>
          {addUserMutation.isError && (
            <p
              className="text-destructive text-sm"
              data-ocid="users.add_error_state"
            >
              Failed to add user. Check the principal ID.
            </p>
          )}
        </div>
      </div>

      {/* Admins section */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Shield size={16} className="text-primary" />
          <h2 className="font-display font-bold text-foreground">Admins</h2>
        </div>

        {isLoadingAdmins ? (
          <div className="space-y-2" data-ocid="users.admins_loading_state">
            {[1, 2].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : admins.length === 0 ? (
          <p
            className="text-muted-foreground text-sm text-center py-3"
            data-ocid="users.admins_empty_state"
          >
            No admins yet
          </p>
        ) : (
          <div className="space-y-2" data-ocid="users.admins_list">
            {sortedAdmins.map((admin, idx) => (
              <div
                key={admin.principal.toText()}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl border",
                  admin.isFrozen
                    ? "bg-muted/50 border-muted-foreground/20"
                    : "bg-primary/5 border-primary/20",
                )}
                data-ocid={`users.admin_item.${idx + 1}`}
              >
                <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-primary text-sm font-bold shrink-0">
                  {admin.name[0]?.toUpperCase() ?? "A"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground text-sm">
                      {admin.name}
                    </p>
                    {admin.isFrozen ? (
                      <span className="text-xs border border-muted-foreground/40 text-muted-foreground px-1.5 py-0.5 rounded-full">
                        Frozen
                      </span>
                    ) : (
                      <span className="text-xs border border-primary/40 text-primary px-1.5 py-0.5 rounded-full">
                        Admin
                      </span>
                    )}
                  </div>
                  <p className="text-muted-foreground text-xs font-mono truncate">
                    {truncatePrincipal(admin.principal)}
                  </p>
                </div>
                {isRoot && (
                  <button
                    type="button"
                    onClick={() => handleFreezeToggle(admin)}
                    disabled={
                      freezeAdminMutation.isPending ||
                      unfreezeAdminMutation.isPending
                    }
                    className={cn(
                      "p-2 rounded-lg transition-smooth disabled:opacity-50",
                      admin.isFrozen
                        ? "text-muted-foreground hover:text-primary hover:bg-primary/10"
                        : "text-muted-foreground hover:text-blue-500 hover:bg-blue-500/10",
                    )}
                    aria-label={
                      admin.isFrozen ? "Unfreeze admin" : "Freeze admin"
                    }
                    data-ocid={`users.freeze_admin_button.${idx + 1}`}
                  >
                    {freezeAdminMutation.isPending ||
                    unfreezeAdminMutation.isPending ? (
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                    ) : (
                      <Snowflake size={15} />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    removeAdminMutation.mutate(admin.principal as Principal)
                  }
                  disabled={removeAdminMutation.isPending}
                  className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth disabled:opacity-50"
                  aria-label="Remove admin"
                  data-ocid={`users.remove_admin_button.${idx + 1}`}
                >
                  {removeAdminMutation.isPending ? (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-destructive border-t-transparent animate-spin" />
                  ) : (
                    <ShieldOff size={15} />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add admin form */}
        <div className="border-t border-border pt-4 space-y-3">
          <p className="text-sm font-medium text-foreground">
            Grant admin access
          </p>
          <input
            type="text"
            value={adminPrincipal}
            onChange={(e) => setAdminPrincipal(e.target.value)}
            placeholder="Principal ID"
            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth font-mono text-sm"
            data-ocid="users.add_admin_principal_input"
          />
          <input
            type="text"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
            placeholder="Display name"
            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm"
            data-ocid="users.add_admin_name_input"
          />
          <button
            type="button"
            onClick={() => addAdminMutation.mutate()}
            disabled={
              addAdminMutation.isPending ||
              !adminPrincipal.trim() ||
              !adminName.trim()
            }
            className="w-full min-h-12 flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-smooth"
            data-ocid="users.add_admin_submit_button"
          >
            <Shield size={15} />
            {addAdminMutation.isPending ? "Adding…" : "Add Admin"}
          </button>
        </div>
      </div>
    </div>
  );
}

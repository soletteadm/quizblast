import { c as createLucideIcon, d as useQueryClient, m as useRole, r as reactExports, j as jsxRuntimeExports, g as cn, u as ue, P as Principal, a as createActor } from "./index-mo7HCV2X.js";
import { u as useActor, a as useQuery } from "./useActor-n1qDWNDe.js";
import { u as useMutation } from "./useMutation-C3urlTxH.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$4 = [
  ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
];
const Search = createLucideIcon("search", __iconNode$4);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [
  ["path", { d: "m2 2 20 20", key: "1ooewy" }],
  [
    "path",
    {
      d: "M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.48-1.97 5.9-3.71",
      key: "1jlk70"
    }
  ],
  [
    "path",
    {
      d: "M9.309 3.652A12.252 12.252 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a9.784 9.784 0 0 1-.08 1.264",
      key: "18rp1v"
    }
  ]
];
const ShieldOff = createLucideIcon("shield-off", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ]
];
const Shield = createLucideIcon("shield", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "m10 20-1.25-2.5L6 18", key: "18frcb" }],
  ["path", { d: "M10 4 8.75 6.5 6 6", key: "7mghy3" }],
  ["path", { d: "m14 20 1.25-2.5L18 18", key: "1chtki" }],
  ["path", { d: "m14 4 1.25 2.5L18 6", key: "1b4wsy" }],
  ["path", { d: "m17 21-3-6h-4", key: "15hhxa" }],
  ["path", { d: "m17 3-3 6 1.5 3", key: "11697g" }],
  ["path", { d: "M2 12h6.5L10 9", key: "kv9z4n" }],
  ["path", { d: "m20 10-1.5 2 1.5 2", key: "1swlpi" }],
  ["path", { d: "M22 12h-6.5L14 15", key: "1mxi28" }],
  ["path", { d: "m4 10 1.5 2L4 14", key: "k9enpj" }],
  ["path", { d: "m7 21 3-6-1.5-3", key: "j8hb9u" }],
  ["path", { d: "m7 3 3 6h4", key: "1otusx" }]
];
const Snowflake = createLucideIcon("snowflake", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
  ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
  ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
  ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
];
const UserPlus = createLucideIcon("user-plus", __iconNode);
function truncatePrincipal(p) {
  const s = p.toText();
  return s.length <= 16 ? s : `${s.slice(0, 8)}…${s.slice(-5)}`;
}
function UsersPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  const { role } = useRole();
  const isRoot = role === "admin";
  const [searchTerm, setSearchTerm] = reactExports.useState("");
  const [searchResults, setSearchResults] = reactExports.useState([]);
  const [hasSearched, setHasSearched] = reactExports.useState(false);
  const [addPrincipal, setAddPrincipal] = reactExports.useState("");
  const [addNickname, setAddNickname] = reactExports.useState("");
  const [addEmail, setAddEmail] = reactExports.useState("");
  const [adminPrincipal, setAdminPrincipal] = reactExports.useState("");
  const [adminName, setAdminName] = reactExports.useState("");
  const { data: admins = [], isLoading: isLoadingAdmins } = useQuery({
    queryKey: ["admins"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllAdmins();
    },
    enabled: !!actor && !isFetching
  });
  const sortedAdmins = [...admins].sort((a, b) => {
    if (a.isFrozen === b.isFrozen) return 0;
    return a.isFrozen ? 1 : -1;
  });
  const searchMutation = useMutation({
    mutationFn: async (term) => {
      if (!actor) throw new Error("No actor");
      return actor.searchUsers(term);
    },
    onSuccess: (users) => {
      setSearchResults(users);
      setHasSearched(true);
    },
    onError: () => ue.error("Search failed")
  });
  const addUserMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const principal = Principal.fromText(addPrincipal.trim());
      await actor.addUser(
        principal,
        addNickname.trim(),
        addEmail.trim() || null
      );
    },
    onSuccess: () => {
      ue.success("User added");
      setAddPrincipal("");
      setAddNickname("");
      setAddEmail("");
    },
    onError: () => ue.error("Failed to add user — check the principal ID")
  });
  const addAdminMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const principal = Principal.fromText(adminPrincipal.trim());
      await actor.addAdmin(principal, adminName.trim());
    },
    onSuccess: () => {
      ue.success("Admin added");
      queryClient.invalidateQueries({ queryKey: ["admins"] });
      setAdminPrincipal("");
      setAdminName("");
    },
    onError: () => ue.error("Failed to add admin — check the principal ID")
  });
  const freezeAdminMutation = useMutation({
    mutationFn: async (principal) => {
      if (!actor) throw new Error("No actor");
      await actor.freezeAdmin(principal);
    },
    onSuccess: () => {
      ue.success("Admin frozen");
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: () => ue.error("Failed to freeze admin")
  });
  const unfreezeAdminMutation = useMutation({
    mutationFn: async (principal) => {
      if (!actor) throw new Error("No actor");
      await actor.unfreezeAdmin(principal);
    },
    onSuccess: () => {
      ue.success("Admin unfrozen");
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: () => ue.error("Failed to unfreeze admin")
  });
  const handleFreezeToggle = (admin) => {
    if (!admin.isFrozen) {
      if (window.confirm(
        "Freeze this admin? They will lose admin access until unfrozen."
      )) {
        freezeAdminMutation.mutate(admin.principal);
      }
    } else {
      unfreezeAdminMutation.mutate(admin.principal);
    }
  };
  const removeAdminMutation = useMutation({
    mutationFn: async (principal) => {
      if (!actor) throw new Error("No actor");
      await actor.removeAdmin(principal);
    },
    onSuccess: () => {
      ue.success("Admin removed");
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: () => ue.error("Failed to remove admin")
  });
  const handleSearch = () => {
    if (!searchTerm.trim()) return;
    searchMutation.mutate(searchTerm.trim());
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6 space-y-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Users" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-0.5", children: "Search users and manage admin access" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { size: 16, className: "text-muted-foreground" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-foreground", children: "Search Users" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: searchTerm,
            onChange: (e) => setSearchTerm(e.target.value),
            onKeyDown: (e) => e.key === "Enter" && handleSearch(),
            placeholder: "Search by name or email…",
            className: "flex-1 px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm",
            "data-ocid": "users.search_input"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleSearch,
            disabled: !searchTerm.trim() || searchMutation.isPending,
            className: "px-4 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-50 transition-smooth",
            "data-ocid": "users.search_button",
            children: searchMutation.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-4 h-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { size: 16 })
          }
        )
      ] }),
      hasSearched && searchResults.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "p",
        {
          className: "text-muted-foreground text-sm text-center py-2",
          "data-ocid": "users.search_empty_state",
          children: [
            "No users found for “",
            searchTerm,
            "”"
          ]
        }
      ),
      searchResults.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", "data-ocid": "users.search_results", children: searchResults.map((user, idx) => {
        var _a;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex items-center gap-3 px-4 py-3 rounded-xl bg-background border border-border/50",
            "data-ocid": `users.search_result.${idx + 1}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-primary text-sm font-bold shrink-0", children: ((_a = user.nickname[0]) == null ? void 0 : _a.toUpperCase()) ?? "U" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-foreground text-sm", children: user.nickname }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground font-mono truncate", children: [
                  truncatePrincipal(user.principal),
                  user.email ? ` · ${user.email}` : ""
                ] })
              ] })
            ]
          },
          user.principal.toText()
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(UserPlus, { size: 16, className: "text-accent" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-foreground", children: "Add User" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "label",
            {
              htmlFor: "add-principal",
              className: "text-xs text-muted-foreground font-medium",
              children: "Principal ID *"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "add-principal",
              type: "text",
              value: addPrincipal,
              onChange: (e) => setAddPrincipal(e.target.value),
              placeholder: "aaaaa-bbbbb-ccccc-…",
              className: "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth font-mono text-sm",
              "data-ocid": "users.add_principal_input"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "label",
              {
                htmlFor: "add-nickname",
                className: "text-xs text-muted-foreground font-medium",
                children: "Nickname *"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "add-nickname",
                type: "text",
                value: addNickname,
                onChange: (e) => setAddNickname(e.target.value),
                placeholder: "QuizMaster99",
                className: "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm",
                "data-ocid": "users.add_nickname_input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "label",
              {
                htmlFor: "add-email",
                className: "text-xs text-muted-foreground font-medium",
                children: "Email (optional)"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "add-email",
                type: "email",
                value: addEmail,
                onChange: (e) => setAddEmail(e.target.value),
                placeholder: "user@example.com",
                className: "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm",
                "data-ocid": "users.add_email_input"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => addUserMutation.mutate(),
            disabled: addUserMutation.isPending || !addPrincipal.trim() || !addNickname.trim(),
            className: cn(
              "w-full min-h-12 flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-smooth"
            ),
            "data-ocid": "users.add_submit_button",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(UserPlus, { size: 15 }),
              addUserMutation.isPending ? "Adding…" : "Add User"
            ]
          }
        ),
        addUserMutation.isError && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "p",
          {
            className: "text-destructive text-sm",
            "data-ocid": "users.add_error_state",
            children: "Failed to add user. Check the principal ID."
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl p-5 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { size: 16, className: "text-primary" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-foreground", children: "Admins" })
      ] }),
      isLoadingAdmins ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", "data-ocid": "users.admins_loading_state", children: [1, 2].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-14 rounded-xl bg-muted animate-pulse" }, i)) }) : admins.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        "p",
        {
          className: "text-muted-foreground text-sm text-center py-3",
          "data-ocid": "users.admins_empty_state",
          children: "No admins yet"
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", "data-ocid": "users.admins_list", children: sortedAdmins.map((admin, idx) => {
        var _a;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl border",
              admin.isFrozen ? "bg-muted/50 border-muted-foreground/20" : "bg-primary/5 border-primary/20"
            ),
            "data-ocid": `users.admin_item.${idx + 1}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-primary text-sm font-bold shrink-0", children: ((_a = admin.name[0]) == null ? void 0 : _a.toUpperCase()) ?? "A" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-foreground text-sm", children: admin.name }),
                  admin.isFrozen ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs border border-muted-foreground/40 text-muted-foreground px-1.5 py-0.5 rounded-full", children: "Frozen" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs border border-primary/40 text-primary px-1.5 py-0.5 rounded-full", children: "Admin" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-xs font-mono truncate", children: truncatePrincipal(admin.principal) })
              ] }),
              isRoot && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleFreezeToggle(admin),
                  disabled: freezeAdminMutation.isPending || unfreezeAdminMutation.isPending,
                  className: cn(
                    "p-2 rounded-lg transition-smooth disabled:opacity-50",
                    admin.isFrozen ? "text-muted-foreground hover:text-primary hover:bg-primary/10" : "text-muted-foreground hover:text-blue-500 hover:bg-blue-500/10"
                  ),
                  "aria-label": admin.isFrozen ? "Unfreeze admin" : "Freeze admin",
                  "data-ocid": `users.freeze_admin_button.${idx + 1}`,
                  children: freezeAdminMutation.isPending || unfreezeAdminMutation.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-3.5 h-3.5 rounded-full border-2 border-primary border-t-transparent animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Snowflake, { size: 15 })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => removeAdminMutation.mutate(admin.principal),
                  disabled: removeAdminMutation.isPending,
                  className: "p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth disabled:opacity-50",
                  "aria-label": "Remove admin",
                  "data-ocid": `users.remove_admin_button.${idx + 1}`,
                  children: removeAdminMutation.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-3.5 h-3.5 rounded-full border-2 border-destructive border-t-transparent animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldOff, { size: 15 })
                }
              )
            ]
          },
          admin.principal.toText()
        );
      }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t border-border pt-4 space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground", children: "Grant admin access" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: adminPrincipal,
            onChange: (e) => setAdminPrincipal(e.target.value),
            placeholder: "Principal ID",
            className: "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth font-mono text-sm",
            "data-ocid": "users.add_admin_principal_input"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: adminName,
            onChange: (e) => setAdminName(e.target.value),
            placeholder: "Display name",
            className: "w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth text-sm",
            "data-ocid": "users.add_admin_name_input"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => addAdminMutation.mutate(),
            disabled: addAdminMutation.isPending || !adminPrincipal.trim() || !adminName.trim(),
            className: "w-full min-h-12 flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-smooth",
            "data-ocid": "users.add_admin_submit_button",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { size: 15 }),
              addAdminMutation.isPending ? "Adding…" : "Add Admin"
            ]
          }
        )
      ] })
    ] })
  ] });
}
export {
  UsersPage
};

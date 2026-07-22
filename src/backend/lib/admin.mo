import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Types "../types/admin";
import CommonTypes "../types/common";

module {

  // Hardcoded admin principals — always recognized regardless of upgrade history.
  let ADMIN_PRINCIPALS : [Text] = [
    "5f6v7-roe4g-shvuy-q5mgg-3we57-vqwbe-55ie6-7mrpn-2wyqx-ll5tv-5qe",
    "3wcyy-lqkdb-weqsm-uwgph-ldqrw-udiuv-ytql6-2uzib-aqxdk-rgh37-fae",
    "awurj-bnsle-lhdnp-hhnoh-qojhd-yfeiq-usnta-hbixn-knibv-k64qr-eae",
  ];

  public func isAdmin(
    admins : List.List<Types.Admin>,
    principal : Principal,
  ) : Bool {
    // Always check hardcoded array first (with whitespace trimming).
    // This ensures both principals work regardless of stable state / upgrade history.
    let callerText = principal.toText();
    for (p in ADMIN_PRINCIPALS.vals()) {
      if (p == callerText) {
        return true;
      };
    };
    // Fallback: check the dynamic admins List for runtime-added admins.
    // Frozen dynamic admins are NOT treated as admin.
    for (a in admins.toArray().vals()) {
      if (Principal.equal(a.principal, principal) and not a.isFrozen) {
        return true;
      };
    };
    false;
  };

  public func addAdmin(
    admins : List.List<Types.Admin>,
    principal : Principal,
    name : Text,
    now : CommonTypes.Timestamp,
  ) : () {
    // Idempotent: only add if not already admin
    let exists = admins.any(func(a) { a.principal == principal });
    if (not exists) {
      admins.add({ principal; name; addedAt = now; isFrozen = false });
    };
  };

  public func removeAdmin(
    admins : List.List<Types.Admin>,
    principal : Principal,
  ) : () {
    let exists = admins.any(func(a) { a.principal == principal });
    if (exists) {
      let filtered = admins.filter(func(a) { a.principal != principal });
      admins.clear();
      admins.append(filtered);
    };
  };

  // Returns only non-frozen admins (used for access control display).
  public func listAdmins(admins : List.List<Types.Admin>) : [Types.Admin] {
    admins.filter(func(a) { not a.isFrozen }).toArray()
  };

  // Returns all admins including frozen (used for admin management UI).
  public func listAllAdmins(admins : List.List<Types.Admin>) : [Types.Admin] {
    admins.toArray()
  };

  public func freezeAdmin(
    admins : List.List<Types.Admin>,
    target : Principal,
  ) : () {
    admins.mapInPlace(
      func(a) {
        if (Principal.equal(a.principal, target)) { { a with isFrozen = true } } else { a };
      }
    );
  };

  public func unfreezeAdmin(
    admins : List.List<Types.Admin>,
    target : Principal,
  ) : () {
    admins.mapInPlace(
      func(a) {
        if (Principal.equal(a.principal, target)) { { a with isFrozen = false } } else { a };
      }
    );
  };
  // Root-admin check: checks ADMIN_PRINCIPALS directly, bypassing the dynamic admins list.
  // Use this wherever ADMIN_PRINCIPALS must override all sharing/access restrictions.
  public func isRootAdmin(principal : Principal) : Bool {
    let callerText = principal.toText();
    for (p in ADMIN_PRINCIPALS.vals()) {
      if (p == callerText) {
        return true;
      };
    };
    false;
  };
};

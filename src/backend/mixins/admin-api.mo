import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AdminLib "../lib/admin";
import AdminTypes "../types/admin";

mixin (admins : List.List<AdminTypes.Admin>) {

  // UserRole variant — mirrors what the frontend expects for role badge display
  type UserRole = { #admin; #user; #guest };

  public query ({ caller }) func isAdmin() : async Bool {
    AdminLib.isAdmin(admins, caller)
  };

  // getMyRole: returns the caller's role as a variant.
  // #admin  — caller is in admin_controllers or dynamic admins list
  // #guest  — caller is anonymous
  // #user   — caller is authenticated but not an admin
  public query ({ caller }) func getMyRole() : async UserRole {
    if (caller.isAnonymous()) {
      return #guest;
    };
    if (AdminLib.isAdmin(admins, caller)) {
      return #admin;
    };
    #user;
  };

  public shared ({ caller }) func addAdmin(principal : Principal, name : Text) : async () {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    AdminLib.addAdmin(admins, principal, name, Time.now());
  };

  public shared ({ caller }) func removeAdmin(principal : Principal) : async () {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    AdminLib.removeAdmin(admins, principal);
  };

  public query ({ caller }) func listAdmins() : async [AdminTypes.Admin] {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    AdminLib.listAdmins(admins)
  };

  // Returns all admins including frozen — for admin management UI.
  public query ({ caller }) func listAllAdmins() : async [AdminTypes.Admin] {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    AdminLib.listAllAdmins(admins)
  };

  public shared ({ caller }) func freezeAdmin(target : Principal) : async () {
    if (not AdminLib.isRootAdmin(caller)) {
      Runtime.trap("Unauthorized: root admin only");
    };
    AdminLib.freezeAdmin(admins, target);
  };

  public shared ({ caller }) func unfreezeAdmin(target : Principal) : async () {
    if (not AdminLib.isRootAdmin(caller)) {
      Runtime.trap("Unauthorized: root admin only");
    };
    AdminLib.unfreezeAdmin(admins, target);
  };
};

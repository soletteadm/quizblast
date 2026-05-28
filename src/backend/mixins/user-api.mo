import List "mo:core/List";
import Runtime "mo:core/Runtime";
import UserLib "../lib/user";
import UserTypes "../types/user";
import AdminLib "../lib/admin";
import AdminTypes "../types/admin";

mixin (
  users : List.List<UserTypes.User>,
  admins : List.List<AdminTypes.Admin>,
) {

  // Upsert calling user's own profile
  public shared ({ caller }) func upsertMyProfile(nickname : Text, email : ?Text) : async () {
    UserLib.upsertUser(users, { principal = caller; nickname; email });
  };

  // Admin: add a user by principal
  public shared ({ caller }) func addUser(principal : Principal, nickname : Text, email : ?Text) : async () {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    UserLib.addUser(users, { principal; nickname; email });
  };

  // Search users by nickname or email (admin only)
  public query ({ caller }) func searchUsers(term : Text) : async [UserTypes.User] {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    UserLib.searchUsers(users, term)
  };

  // Get own profile
  public query ({ caller }) func getMyProfile() : async ?UserTypes.User {
    UserLib.getUser(users, caller)
  };
};

import List "mo:core/List";
import Types "../types/user";

module {
  public func addUser(
    users : List.List<Types.User>,
    user : Types.User,
  ) : () {
    let exists = users.any(func(u) { u.principal == user.principal });
    if (not exists) {
      users.add(user);
    };
  };

  public func upsertUser(
    users : List.List<Types.User>,
    user : Types.User,
  ) : () {
    let idx = users.findIndex(func(u) { u.principal == user.principal });
    switch (idx) {
      case (?i) { users.put(i, user) };
      case null { users.add(user) };
    };
  };

  public func searchUsers(
    users : List.List<Types.User>,
    term : Text,
  ) : [Types.User] {
    let lower = term.toLower();
    users.filter(func(u) {
      u.nickname.toLower().contains(#text lower) or
      (switch (u.email) {
        case (?e) e.toLower().contains(#text lower);
        case null false;
      })
    }).toArray()
  };

  public func getUser(
    users : List.List<Types.User>,
    principal : Principal,
  ) : ?Types.User {
    users.find(func(u) { u.principal == principal })
  };
};

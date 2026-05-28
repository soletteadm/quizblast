module {
  // Registered users (Internet Identity login)
  public type User = {
    principal : Principal;
    nickname : Text;
    email : ?Text;
  };

  // Guest (nickname-only, no persistent score)
  public type Guest = {
    guestId : Text; // ephemeral unique id (e.g. session-scoped)
    nickname : Text;
  };

  // Player identity during a session — either registered or guest
  public type PlayerIdentity = {
    #registered : Principal;
    #guest : Text; // guestId
  };
};

import CommonTypes "common";

module {
  public type Admin = {
    principal : Principal;
    name : Text;
    addedAt : CommonTypes.Timestamp;
    isFrozen : Bool;
  };
};

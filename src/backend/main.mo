import Time "mo:core/Time";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Prim "mo:prim";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type Response = {
    name : Text;
    game : Text;
    voiceChat : Text;
    time : Text;
    timestamp : Time.Time;
  };

  var responses : [Response] = [];

  public shared ({ caller }) func submitResponse(name : Text, game : Text, voiceChat : Text, time : Text) : async () {
    let response : Response = {
      name;
      game;
      voiceChat;
      time;
      timestamp = Time.now();
    };
    responses := responses.concat([response]);
  };

  public query ({ caller }) func getResponses() : async [Response] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can access all responses");
    };
    responses;
  };

  // Claim admin by providing the secret token. First caller with correct token becomes admin.
  public shared ({ caller }) func claimAdmin(secret : Text) : async Bool {
    if (caller.isAnonymous()) { return false };
    if (accessControlState.adminAssigned) { return false };
    switch (Prim.envVar<system>("CAFFEINE_ADMIN_TOKEN")) {
      case (null) { return false };
      case (?adminToken) {
        if (secret == adminToken) {
          accessControlState.userRoles.add(caller, #admin);
          accessControlState.adminAssigned := true;
          return true;
        } else {
          return false;
        };
      };
    };
  };

  public query func isAdminAssigned() : async Bool {
    accessControlState.adminAssigned;
  };
};

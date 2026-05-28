import Map "mo:core/Map";
import List "mo:core/List";
import AdminLib "../lib/admin";
import AdminTypes "../types/admin";
import CommonTypes "../types/common";

// aiProviderConfigs keyed by aiProviderKey(provider) (Text) for stable Map ordering
// activeAiProviderCell: single-element List<Text>; empty = none selected
mixin (
  admins : List.List<AdminTypes.Admin>,
  aiProviderConfigs : Map.Map<Text, CommonTypes.AiProviderConfig>,
  activeAiProviderCell : List.List<Text>,
  openAiApiKeyCell : List.List<Text>,
) {

  // Store or update config for a provider. Also syncs the legacy openAiApiKeyCell
  // when the provider is #openai so the existing AI generation flow keeps working.
  public shared ({ caller }) func setAiProviderConfig(
    provider : CommonTypes.AiProvider,
    apiKey : Text,
  ) : async { #ok; #err : Text } {
    if (not AdminLib.isAdmin(admins, caller)) {
      return #err("Unauthorized: admin only");
    };
    if (apiKey == "") {
      return #err("API key must not be empty");
    };
    let config : CommonTypes.AiProviderConfig = { provider; apiKey };
    aiProviderConfigs.add(CommonTypes.aiProviderKey(provider), config);
    // Backward compat: keep the legacy cell in sync for #openai
    switch (provider) {
      case (#openai) { openAiApiKeyCell.put(0, apiKey) };
      case (_) {};
    };
    #ok
  };

  // Set the active provider. The provider must already have a config stored.
  public shared ({ caller }) func setActiveAiProvider(
    provider : CommonTypes.AiProvider,
  ) : async { #ok; #err : Text } {
    if (not AdminLib.isAdmin(admins, caller)) {
      return #err("Unauthorized: admin only");
    };
    let key = CommonTypes.aiProviderKey(provider);
    switch (aiProviderConfigs.get(key)) {
      case (null) {
        return #err("No configuration found for the selected provider. Please set an API key first.");
      };
      case (?_) {};
    };
    if (activeAiProviderCell.size() == 0) {
      activeAiProviderCell.add(key);
    } else {
      activeAiProviderCell.put(0, key);
    };
    #ok
  };

  // Remove config for a provider. Also clears the legacy openAiApiKeyCell when provider is #openai.
  public shared ({ caller }) func removeAiProviderConfig(
    provider : CommonTypes.AiProvider,
  ) : async { #ok; #err : Text } {
    if (not AdminLib.isAdmin(admins, caller)) {
      return #err("Unauthorized: admin only");
    };
    let key = CommonTypes.aiProviderKey(provider);
    aiProviderConfigs.remove(key);
    // Backward compat: clear legacy cell when removing #openai
    switch (provider) {
      case (#openai) { openAiApiKeyCell.put(0, "") };
      case (_) {};
    };
    // If the removed provider was active, clear the active selection
    if (activeAiProviderCell.size() > 0 and activeAiProviderCell.at(0) == key) {
      activeAiProviderCell.clear();
    };
    #ok
  };

  // Returns status for all known providers. Never reveals actual key values.
  public query func getAiProviderStatus() : async CommonTypes.AiProviderStatus {
    let allProviders : [CommonTypes.AiProvider] = [#openai, #anthropic, #googleGemini];
    let providers = allProviders.map(
      func(p : CommonTypes.AiProvider) : { provider : CommonTypes.AiProvider; hasKey : Bool } {
        { provider = p; hasKey = aiProviderConfigs.get(CommonTypes.aiProviderKey(p)) != null }
      }
    );
    let activeProvider : ?CommonTypes.AiProvider = if (activeAiProviderCell.size() == 0) {
      null
    } else {
      let key = activeAiProviderCell.at(0);
      if (key == "openai") { ?#openai }
      else if (key == "anthropic") { ?#anthropic }
      else if (key == "googleGemini") { ?#googleGemini }
      else { null };
    };
    { activeProvider; providers }
  };
};

import Time "mo:core/Time";

module {
  public type Timestamp = Time.Time; // Int nanoseconds
  public type QuestionnaireSize = { #s5; #s10; #s15; #s20; #s25; #s30; #s40; #s50 };

  // AI provider variant — extend here when adding new providers
  public type AiProvider = { #openai; #anthropic; #googleGemini };

  // Per-provider configuration — only apiKey for now; extend later
  public type AiProviderConfig = {
    provider : AiProvider;
    apiKey : Text;
  };

  // Text key for a provider — used as Map key since variants need explicit compare
  public func aiProviderKey(p : AiProvider) : Text {
    switch (p) {
      case (#openai) "openai";
      case (#anthropic) "anthropic";
      case (#googleGemini) "googleGemini";
    };
  };

  // Shape returned by getAiProviderStatus — never includes the actual key
  public type AiProviderStatus = {
    activeProvider : ?AiProvider;
    providers : [{ provider : AiProvider; hasKey : Bool }];
  };
};

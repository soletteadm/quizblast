import Text "mo:core/Text";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Blob "mo:core/Blob";
import Time "mo:core/Time";
import Error "mo:core/Error";
import Debug "mo:core/Debug";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import IC "ic:aaaaa-aa";
import Types "../types/questionnaire";
import CommonTypes "../types/common";

module {

  // ── JSON helpers ──────────────────────────────────────────────────────────

  // Convert a Text to [Char] for indexed access
  func textToChars(t : Text) : [Char] {
    t.toArray()
  };

  // Slice a char array into Text from index `from` (inclusive) to `to` (exclusive)
  func charsSliceText(chars : [Char], from : Nat, to : Nat) : Text {
    let len = chars.size();
    if (from >= len or from >= to) return "";
    let end = if (to > len) len else to;
    Text.fromIter(chars.sliceToArray(from, end).values());
  };

  // Find first occurrence of needle (as Text) in haystack chars, starting at `start`.
  // Returns index of first matching char or null.
  func findSubstring(haystack : [Char], needle : [Char], start : Nat) : ?Nat {
    let hLen = haystack.size();
    let nLen = needle.size();
    if (nLen == 0) return ?start;
    if (hLen < nLen) return null;
    var i = start;
    label outer while (i + nLen <= hLen) {
      var j = 0;
      var match = true;
      label inner while (j < nLen) {
        if (haystack[i + j] != needle[j]) { match := false; break inner };
        j += 1;
      };
      if (match) return ?i;
      i += 1;
    };
    null;
  };

  // Extract the value of `"key": "<value>"` from a JSON string (chars).
  // Handles both compact ("key":"value") and pretty-printed ("key": "value") JSON.
  // Returns the value text (with escape sequences resolved) or null.
  func jsonGetStringChars(chars : [Char], key : Text) : ?Text {
    // Search for "key": — stop at the colon (no quote yet, so we can skip whitespace)
    let needle = textToChars("\"" # key # "\":");
    switch (findSubstring(chars, needle, 0)) {
      case null null;
      case (?pos) {
        // Skip past the needle (key + colon), then skip optional whitespace
        var i = pos + needle.size();
        let len = chars.size();
        while (i < len and (chars[i] == ' ' or chars[i] == '\n' or chars[i] == '\r' or chars[i] == '\t')) {
          i += 1;
        };
        // Expect the opening quote of the string value
        if (i >= len or chars[i] != '\"') return null;
        i += 1; // move past the opening quote
        // Extract characters until the matching closing quote, handling escape sequences
        var result = "";
        var escaped = false;
        label scan while (i < len) {
          let c = chars[i];
          if (escaped) {
            if (c == 'n') { result #= "\n" } else if (c == 't') {
              result #= "\t";
            } else if (c == 'r') {
              result #= "\r";
            } else { result #= Text.fromChar(c) };
            escaped := false;
          } else if (c == '\\') {
            escaped := true;
          } else if (c == '\"') {
            break scan;
          } else {
            result #= Text.fromChar(c);
          };
          i += 1;
        };
        ?result;
      };
    };
  };

  // Extract array raw content for `"key":[...]` from a JSON string (chars).
  // Returns the inner content between the outermost [ ] brackets.
  // Handles optional whitespace between "key": and [  (e.g. "choices": [...])
  func jsonGetArrayRawChars(chars : [Char], key : Text) : ?Text {
    let needle = textToChars("\"" # key # "\":");
    switch (findSubstring(chars, needle, 0)) {
      case null null;
      case (?pos) {
        // Skip whitespace after the colon to find the opening '['
        var scanPos = pos + needle.size();
        let len0 = chars.size();
        while (scanPos < len0 and (chars[scanPos] == ' ' or chars[scanPos] == '\n' or chars[scanPos] == '\r' or chars[scanPos] == '\t')) {
          scanPos += 1;
        };
        if (scanPos >= len0 or chars[scanPos] != '[') return null;
        let start = scanPos + 1; // one char past the opening [
        var depth = 1;
        var i = start;
        let len = chars.size();
        var inString = false;
        var escaped = false;
        label scan while (i < len) {
          let c = chars[i];
          if (escaped) {
            escaped := false;
          } else if (inString) {
            if (c == '\\') { escaped := true } else if (c == '\"') { inString := false };
          } else {
            if (c == '\"') { inString := true } else if (c == '[') {
              depth += 1;
            } else if (c == ']') {
              depth -= 1;
              if (depth == 0) {
                return ?charsSliceText(chars, start, i);
              };
            };
          };
          i += 1;
        };
        null;
      };
    };
  };

  // Extract the raw object value for `"key":{...}` from a JSON string (chars).
  // Returns the full object text including the surrounding { }.
  // Handles optional whitespace between "key": and {
  func jsonGetObjectRawChars(chars : [Char], key : Text) : ?Text {
    let needle = textToChars("\"" # key # "\":");
    switch (findSubstring(chars, needle, 0)) {
      case null null;
      case (?pos) {
        // Skip whitespace after the colon to find the opening '{'
        var scanPos = pos + needle.size();
        let len0 = chars.size();
        while (scanPos < len0 and (chars[scanPos] == ' ' or chars[scanPos] == '\n' or chars[scanPos] == '\r' or chars[scanPos] == '\t')) {
          scanPos += 1;
        };
        if (scanPos >= len0 or chars[scanPos] != '{') return null;
        let start = scanPos; // points to the opening {
        var depth = 1;
        var i = start + 1;
        var inString = false;
        var escaped = false;
        let len = chars.size();
        label scan while (i < len) {
          let c = chars[i];
          if (escaped) {
            escaped := false;
          } else if (inString) {
            if (c == '\\') { escaped := true } else if (c == '\"') { inString := false };
          } else {
            if (c == '\"') { inString := true } else if (c == '{') {
              depth += 1;
            } else if (c == '}') {
              depth -= 1;
              if (depth == 0) {
                return ?charsSliceText(chars, start, i + 1);
              };
            };
          };
          i += 1;
        };
        null;
      };
    };
  };

  // Wrapper: operate on Text directly
  func jsonGetString(json : Text, key : Text) : ?Text {
    jsonGetStringChars(textToChars(json), key)
  };

  func jsonGetArrayRaw(json : Text, key : Text) : ?Text {
    jsonGetArrayRawChars(textToChars(json), key)
  };

  func jsonGetObjectRaw(json : Text, key : Text) : ?Text {
    jsonGetObjectRawChars(textToChars(json), key)
  };

  // Extract a numeric value for `"key":NUMBER` from a JSON string (no quotes around value).
  func jsonGetNumber(json : Text, key : Text) : ?Text {
    let chars = textToChars(json);
    let needle = textToChars("\"" # key # "\":");
    switch (findSubstring(chars, needle, 0)) {
      case null null;
      case (?pos) {
        var i = pos + needle.size();
        let len = chars.size();
        // skip whitespace
        while (i < len and (chars[i] == ' ' or chars[i] == '\n' or chars[i] == '\t')) { i += 1 };
        // collect digits
        var numStr = "";
        label digit while (i < len) {
          let c = chars[i];
          if (c >= '0' and c <= '9') {
            numStr #= Text.fromChar(c);
            i += 1;
          } else { break digit };
        };
        if (numStr == "") null else ?numStr;
      };
    };
  };

  // Extract a boolean value for `"key":true/false` from a JSON string.
  func jsonGetBool(json : Text, key : Text) : ?Bool {
    let chars = textToChars(json);
    let needle = textToChars("\"" # key # "\":");
    switch (findSubstring(chars, needle, 0)) {
      case null null;
      case (?pos) {
        var i = pos + needle.size();
        let len = chars.size();
        while (i < len and (chars[i] == ' ' or chars[i] == '\n' or chars[i] == '\t')) { i += 1 };
        if (i + 4 <= len and charsSliceText(chars, i, i + 4) == "true") {
          ?true;
        } else if (i + 5 <= len and charsSliceText(chars, i, i + 5) == "false") {
          ?false;
        } else { null };
      };
    };
  };

  // Extract array of JSON strings from raw inner content like `"a","b","c"`
  // Handles the pattern produced by splitting on `","`.
  func parseStringArray(raw : Text) : [Text] {
    // Split on the pattern `","` to get individual quoted strings
    let parts = raw.split(#text "\",\"");
    let cleaned = parts.toArray().map(
      func(s : Text) : Text {
        var t = s;
        // strip leading `"` if present
        if (t.size() > 0 and t.startsWith(#text "\"")) {
          t := charsSliceText(textToChars(t), 1, t.size());
        };
        // strip trailing `"` if present
        if (t.size() > 0 and t.endsWith(#text "\"")) {
          t := charsSliceText(textToChars(t), 0, t.size() - 1);
        };
        // also strip surrounding whitespace/newlines
        t := t.trim(#predicate(func(c) { c == ' ' or c == '\n' or c == '\r' or c == '\t' }));
        t;
      },
    );
    cleaned.filter(func(s : Text) : Bool { s.size() > 0 })
  };

  // Parse a JSON integer from a trimmed string
  func parseNat(s : Text) : Nat {
    let trimmed = s.trim(#predicate(func(c) { c == ' ' or c == '\n' or c == '\t' or c == '\r' }));
    switch (Nat.fromText(trimmed)) {
      case (?n) n;
      case null 0;
    };
  };

  // Extract all JSON objects `{...}` from a raw JSON array inner content string.
  func parseObjectArray(raw : Text) : [Text] {
    var objects : [Text] = [];
    let chars = textToChars(raw);
    let len = chars.size();
    var i = 0;
    label outerLoop while (i < len) {
      if (chars[i] != '{') { i += 1; continue outerLoop };
      // Found start of an object
      let objStart = i;
      var depth = 1;
      var j = i + 1;
      var inString = false;
      var escaped = false;
      var closed = false;
      label innerLoop while (j < len) {
        let c = chars[j];
        if (escaped) {
          escaped := false;
        } else if (inString) {
          if (c == '\\') { escaped := true } else if (c == '\"') { inString := false };
        } else {
          if (c == '\"') { inString := true } else if (c == '{') {
            depth += 1;
          } else if (c == '}') {
            depth -= 1;
            if (depth == 0) {
              objects := objects.concat([charsSliceText(chars, objStart, j + 1)]);
              i := j + 1;
              closed := true;
              break innerLoop;
            };
          };
        };
        j += 1;
      };
      if (not closed) { i += 1 };
    };
    objects
  };

  let OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
  let OPENAI_IMAGE_URL = "https://api.openai.com/v1/images/generations";

  // ── HTTP helpers ──────────────────────────────────────────────────────────

  func authHeaders(apiKey : Text) : [OutCall.Header] {
    [
      { name = "Authorization"; value = "Bearer " # apiKey },
      { name = "Content-Type"; value = "application/json" },
    ]
  };

  // Escape a text value for embedding in a JSON string literal
  func jsonEscape(s : Text) : Text {
    var out = "";
    for (ch in s.chars()) {
      if (ch == '\"') { out #= "\\\"" } else if (ch == '\\') {
        out #= "\\\\";
      } else if (ch == '\n') { out #= "\\n" } else { out #= Text.fromChar(ch) };
    };
    out
  };

  // Build a JSON chat completions request body.
  // maxTokens caps the response length so OpenAI replies faster (critical for IC's 30s outcall timeout).
  func chatBody(systemPrompt : Text, userMsg : Text, maxTokens : Nat) : Text {
    "{\"model\":\"gpt-4o-mini\",\"max_tokens\":" # maxTokens.toText() # ",\"response_format\":{\"type\":\"json_object\"},\"messages\":[{\"role\":\"system\",\"content\":\"" # jsonEscape(systemPrompt) # "\"},{\"role\":\"user\",\"content\":\"" # jsonEscape(userMsg) # "\"}]}"
  };

  let httpRequestCycles = 231_000_000_000;
  // 100 KB is sufficient for all OpenAI JSON responses; bounding this prevents IC from
  // allocating a large buffer and speeds up the outcall noticeably.
  let maxResponseBytes : Nat64 = 100_000;

  // Direct IC http_request call with bounded max_response_bytes to avoid timeout issues.
  func httpPost(
    url : Text,
    headers : [OutCall.Header],
    body : Text,
    transformFn : OutCall.Transform,
  ) : async Text {
    let allHeaders = headers.concat([
      { name = "User-Agent"; value = "caffeine.ai" },
      { name = "Idempotency-Key"; value = "Time-" # Time.now().toText() },
    ]);
    let requestBody = body.encodeUtf8();
    let httpRequest : IC.http_request_args = {
      url;
      max_response_bytes = ?maxResponseBytes;
      headers = allHeaders;
      body = ?requestBody;
      method = #post;
      transform = ?{
        function = transformFn;
        context = Blob.fromArray([]);
      };
      is_replicated = ?false;
    };
    let httpResponse = await (with cycles = httpRequestCycles) IC.http_request(httpRequest);
    switch (httpResponse.body.decodeUtf8()) {
      case null { "ERROR: empty HTTP response" };
      case (?decoded) { decoded };
    };
  };

  // Extract the assistant "content" string from a chat completions response JSON.
  // OpenAI response structure: {"choices":[{"message":{"content":"...","role":"assistant"}}]}
  // Navigate: choices array -> first object -> message object -> content string
  // The "content" value is an escaped JSON string — jsonGetString() already unescapes it,
  // returning a clean JSON string ready for second-level parsing.
  // Returns #ok(content) on success or #err(reason) if the response contains an error or cannot be parsed.
  func extractContent(responseBody : Text) : {#ok : Text; #err : Text} {
    let chars = textToChars(responseBody);

    // Step 0: check for OpenAI error response {"error":{"message":"...","type":"...",...}}
    switch (jsonGetObjectRawChars(chars, "error")) {
      case (?errorObj) {
        let msg = switch (jsonGetString(errorObj, "message")) {
          case (?m) m;
          case null "Unknown OpenAI error";
        };
        return #err("OpenAI error: " # msg);
      };
      case null {}; // no error field — proceed to parse choices
    };

    // Step 1: get the raw inner text of the "choices" array
    switch (jsonGetArrayRawChars(chars, "choices")) {
      case null {
        Debug.print("extractContent: no 'choices' array found. Body prefix: " # charsSliceText(chars, 0, 200));
        #err("Failed to parse AI response: no choices array found");
      };
      case (?choicesRaw) {
        // Step 2: extract the first object from the choices array
        let choiceObjs = parseObjectArray(choicesRaw);
        if (choiceObjs.size() == 0) return #err("Failed to parse AI response: choices array is empty");
        let firstChoice = choiceObjs[0];
        // Step 3: extract the "message" object from the first choice
        // Use string-level search since firstChoice is already a substring
        switch (jsonGetObjectRaw(firstChoice, "message")) {
          case null {
            // Fallback: try searching for "content" directly in the first choice object
            // (handles cases where "message" wrapping differs)
            switch (jsonGetString(firstChoice, "content")) {
              case (?content) {
                Debug.print("extractContent: found content via direct search in firstChoice");
                #ok(content);
              };
              case null {
                Debug.print("extractContent: no 'message' object and no direct 'content' in: " # firstChoice);
                #err("Failed to parse AI response: no message object in choice");
              };
            };
          };
          case (?messageObj) {
            // Step 4: extract "content" string from the message object.
            // jsonGetString handles JSON escape sequences (\" -> ", \n -> newline, etc.)
            // so the returned value is already valid JSON for second-level parsing.
            switch (jsonGetString(messageObj, "content")) {
              case (?content) {
                // Trim any leading/trailing whitespace from the extracted content
                let trimmed = content.trim(#predicate(func(c) { c == ' ' or c == '\n' or c == '\r' or c == '\t' }));
                #ok(trimmed);
              };
              case null {
                Debug.print("extractContent: no 'content' field in messageObj: " # messageObj);
                #err("Failed to parse AI response: no content field in message");
              };
            };
          };
        };
      };
    };
  };

  // ── Transform callback ────────────────────────────────────────────────────

  public func transform(input : OutCall.TransformationInput) : OutCall.TransformationOutput {
    OutCall.transform(input)
  };

  // ── Public API ────────────────────────────────────────────────────────────

  /// Returns clarifying questions or signals readyToGenerate = true.
  public func getClarifyingQuestions(
    topic : Text,
    priorClarifications : [(Text, Text)],
    apiKey : Text,
    transformFn : OutCall.Transform,
  ) : async {#ok : Types.AiClarifyResponse; #err : Text} {
    if (apiKey == "") {
      return #err("OpenAI API key is not set. Please configure it via setApiKey.");
    };

    var context = "";
    for ((q, a) in priorClarifications.vals()) {
      context #= "Q: " # q # "\nA: " # a # "\n";
    };

    let systemPrompt = "You are a quiz question assistant. The admin is creating a quiz about a topic. Ask 2-3 targeted clarifying questions to understand the specific angle (e.g. time period, difficulty, audience, region). If you already have enough context from prior answers, return readyToGenerate as true and clarifyingQuestions as an empty array. Respond ONLY with valid JSON: {\"clarifyingQuestions\":[\"...\"],\"readyToGenerate\":false}";

    let userMsg = if (context == "") {
      "Topic: " # topic;
    } else {
      "Topic: " # topic # "\n\nPrior clarifications:\n" # context # "\nDo you need more clarification or are you ready to generate?";
    };

    try {
      // max_tokens=500 keeps clarifying questions short → faster OpenAI response within IC's 30s timeout
      let responseText = await httpPost(
        OPENAI_CHAT_URL,
        authHeaders(apiKey),
        chatBody(systemPrompt, userMsg, 500),
        transformFn,
      );

      Debug.print("DEBUG OpenAI raw response: " # responseText);

      switch (extractContent(responseText)) {
        case (#err(msg)) {
          Debug.print("DEBUG extractContent error: " # msg # " | response: " # responseText);
          #err("[AI Error] " # msg);
        };
        case (#ok(content)) {
          let questions = switch (jsonGetArrayRaw(content, "clarifyingQuestions")) {
            case null [];
            case (?raw) parseStringArray(raw);
          };
          let ready = switch (jsonGetBool(content, "readyToGenerate")) {
            case (?b) b;
            case null questions.size() == 0;
          };
          #ok({ clarifyingQuestions = questions; readyToGenerate = ready });
        };
      };
    } catch (e) {
      #err("[AI Error] HTTP outcall failed: " # e.message());
    };
  };

  // ── Helper: parse Question from a JSON object string ──────────────────────

  func sizeToNat(size : CommonTypes.QuestionnaireSize) : Nat {
    switch size {
      case (#s5) 5;
      case (#s10) 10;
      case (#s15) 15;
      case (#s20) 20;
      case (#s25) 25;
      case (#s30) 30;
      case (#s40) 40;
      case (#s50) 50;
    };
  };

  func parseAnswerType(s : Text) : Types.AnswerType {
    if (s == "multi") #multi else #single;
  };

  // Find the index of `answer` in the `options` array. Returns [0] if not found.
  func findAnswerIndex(options : [Text], answer : Text) : [Nat] {
    var i = 0;
    for (opt in options.vals()) {
      if (opt == answer) return [i];
      i += 1;
    };
    [0];
  };

  func parseQuestion(obj : Text, index : Nat, defaultTimeLimit : Nat, defaultAnswerType : Types.AnswerType) : Types.Question {
    // Support both internal format (text/choices/correctChoiceIds) and
    // OpenAI natural format (question/options/answer).
    // "question" key takes precedence over "text" for the question text.
    let questionText = switch (jsonGetString(obj, "question")) {
      case (?t) t;
      case null switch (jsonGetString(obj, "text")) {
        case (?t) t;
        case null "Question " # (index + 1).toText();
      };
    };

    let imageUrl : ?Text = switch (jsonGetString(obj, "image")) {
      case (?url) if (url == "" or url == "null") null else ?url;
      case null switch (jsonGetString(obj, "imageUrl")) {
        case (?url) if (url == "" or url == "null") null else ?url;
        case null null;
      };
    };

    let answerType = switch (jsonGetString(obj, "answerType")) {
      case (?t) parseAnswerType(t);
      case null defaultAnswerType;
    };

    let timeLimit = switch (jsonGetNumber(obj, "timeLimitSeconds")) {
      case (?t) {
        let n = parseNat(t);
        if (n == 0) defaultTimeLimit else n;
      };
      case null defaultTimeLimit;
    };

    // Build choices from either "options" (plain string array) or "choices" (object array)
    let choices : [Types.AnswerChoice] = switch (jsonGetArrayRaw(obj, "options")) {
      case (?rawOptions) {
        // OpenAI natural format: options is an array of plain strings
        let optStrings = parseStringArray(rawOptions);
        optStrings.mapEntries(
          func(optText : Text, ci : Nat) : Types.AnswerChoice {
            { id = ci; text = optText };
          },
        );
      };
      case null switch (jsonGetArrayRaw(obj, "choices")) {
        case null [];
        case (?rawChoices) {
          // Internal format: choices is an array of {"text":"..."} objects
          let choiceObjs = parseObjectArray(rawChoices);
          if (choiceObjs.size() > 0) {
            choiceObjs.mapEntries(
              func(choiceObj : Text, ci : Nat) : Types.AnswerChoice {
                let choiceText = switch (jsonGetString(choiceObj, "text")) {
                  case (?t) t;
                  case null "Choice " # (ci + 1).toText();
                };
                { id = ci; text = choiceText };
              },
            );
          } else {
            // choices may also be a plain string array (fallback)
            let choiceStrs = parseStringArray(rawChoices);
            choiceStrs.mapEntries(
              func(t : Text, ci : Nat) : Types.AnswerChoice { { id = ci; text = t } },
            );
          };
        };
      };
    };

    // Derive correctChoiceIds from either "answer" (string) or "correctChoiceIds" (array)
    let correctIds : [Nat] = switch (jsonGetArrayRaw(obj, "correctChoiceIds")) {
      case (?raw) {
        let parts = raw.split(#text ",");
        let ids = parts.toArray().map(func(s : Text) : Nat { parseNat(s) });
        ids.filter(func(_ : Nat) : Bool { true });
      };
      case null {
        // OpenAI natural format: derive correct index from "answer" string matching options
        switch (jsonGetString(obj, "answer")) {
          case (?answer) {
            let optTexts = choices.map(func(c : Types.AnswerChoice) : Text { c.text });
            findAnswerIndex(optTexts, answer);
          };
          case null [0];
        };
      };
    };

    {
      id = index;
      text = questionText;
      answerType;
      choices;
      correctChoiceIds = correctIds;
      timeLimitSeconds = timeLimit;
      imageUrl;
      animationType = null;
      pointMultiplier = null;
      imageStorageKey = null;
      imageSizeBytes = null;
      imageMimeType = null;
    };
  };

  /// Calls OpenAI to generate a full questionnaire.
  public func generateQuestionnaire(
    req : Types.AiGenerateRequest,
    nextQuestionnaireId : Nat,
    createdBy : Principal,
    apiKey : Text,
    createdAt : Int,
    transformFn : OutCall.Transform,
  ) : async {#ok : Types.Questionnaire; #err : Text} {
    if (apiKey == "") {
      return #err("OpenAI API key is not set. Please configure it via setApiKey.");
    };

    let n = sizeToNat(req.presetSize);
    let answerTypeStr = switch (req.answerType) { case (#single) "single"; case (#multi) "multi" };

    var clarContext = "";
    for ((q, a) in req.clarifications.vals()) {
      clarContext #= "- " # q # ": " # a # "\n";
    };

    let systemPrompt = "You are a quiz generation assistant. Generate exactly " # n.toText() # " quiz questions in JSON format. Each question must have: \"question\" (string), \"image\" (string URL placeholder like https://example.com/imageN.jpg), \"options\" (array of exactly " # req.numChoices.toText() # " strings), \"answer\" (string matching one of the options). Answer type: " # answerTypeStr # ". Time limit per question: " # req.timeLimitSeconds.toText() # " seconds. Respond ONLY with valid JSON: {\"title\":\"...\",\"description\":\"...\",\"questions\":[]}";

    let userMsg = "Topic: " # req.topic # (if (clarContext == "") "" else ("\nDetails:\n" # clarContext));

    try {
      // max_tokens=2000 keeps questionnaire generation within IC's 30s timeout
      let responseText = await httpPost(
        OPENAI_CHAT_URL,
        authHeaders(apiKey),
        chatBody(systemPrompt, userMsg, 2000),
        transformFn,
      );

      Debug.print("DEBUG OpenAI raw response: " # responseText);

      switch (extractContent(responseText)) {
        case (#err(msg)) {
          Debug.print("DEBUG extractContent error: " # msg # " | response: " # responseText);
          #err("[AI Error] " # msg);
        };
        case (#ok(content)) {
          let title = switch (jsonGetString(content, "title")) {
            case (?t) t;
            case null req.topic;
          };
          let description = switch (jsonGetString(content, "description")) {
            case (?d) d;
            case null "AI-generated quiz about " # req.topic;
          };
          let questions : [Types.Question] = switch (jsonGetArrayRaw(content, "questions")) {
            case null [];
            case (?rawQs) {
              let qObjs = parseObjectArray(rawQs);
              qObjs.mapEntries(
                func(obj : Text, i : Nat) : Types.Question {
                  parseQuestion(obj, i, req.timeLimitSeconds, req.answerType);
                },
              );
            };
          };
          #ok({
            id = nextQuestionnaireId;
            title;
            description;
            createdBy;
            createdAt;
            questions;
            presetSize = req.presetSize;
            creatorNickname = "";
            shares = [];
            adminShare = #none;
            editedBy = null;
            editedByNickname = null;
            editedAt = null;
          });
        };
      };
    } catch (e) {
      #err("[AI Error] HTTP outcall failed: " # e.message());
    };
  };

  /// Calls OpenAI DALL-E to generate an image for a question.
  public func generateImage(
    req : Types.AiImageRequest,
    apiKey : Text,
    transformFn : OutCall.Transform,
  ) : async {#ok : Types.AiImageResponse; #err : Text} {
    if (apiKey == "") {
      return #err("OpenAI API key is not set. Please configure it via setApiKey.");
    };

    let prompt = "A visually engaging illustration for a quiz question: " # req.questionText # (if (req.context == "") "" else (" Context: " # req.context)) # ". Clean, colorful, educational style for a quiz app.";

    let body = "{\"model\":\"dall-e-3\",\"prompt\":\"" # jsonEscape(prompt) # "\",\"n\":1,\"size\":\"1024x1024\",\"response_format\":\"url\"}";

    try {
      let responseText = await httpPost(
        OPENAI_IMAGE_URL,
        authHeaders(apiKey),
        body,
        transformFn,
      );

      // DALL-E response: {"data":[{"url":"..."}]}
      switch (jsonGetArrayRaw(responseText, "data")) {
        case null #err("Failed to parse DALL-E response: no data field");
        case (?rawData) {
          let objs = parseObjectArray(rawData);
          if (objs.size() == 0) {
            #err("DALL-E returned empty data array");
          } else {
            switch (jsonGetString(objs[0], "url")) {
              case null #err("No URL in DALL-E response");
              case (?url) #ok({ imageUrl = url });
            };
          };
        };
      };
    } catch (e) {
      #err("[AI Error] HTTP outcall failed: " # e.message());
    };
  };
};

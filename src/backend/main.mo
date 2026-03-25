import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Int "mo:core/Int";
import OutCall "http-outcalls/outcall";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Message = {
    sender : Text;
    message : Text;
    timestamp : Time.Time;
  };

  module Message {
    public func compare(a : Message, b : Message) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  public type ConversationalState = {
    conversation : [Message];
    mood : Text;
    isActive : Bool;
  };

  type ApiConfig = {
    apiKey : Text;
    baseUrl : Text;
    model : Text;
    userName : Text;
    persona : Text;
  };

  public type EmotionalState = {
    energy : Nat;
    tension : Nat;
    connection : Nat;
    focus : Nat;
    currentMood : Text;
  };

  public type MemoryEntry = {
    text : Text;
    timestamp : Time.Time;
  };

  module MemoryEntry {
    public func compare(a : MemoryEntry, b : MemoryEntry) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  public type UserProfile = {
    name : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let apiConfig = Map.empty<Principal, ApiConfig>();
  let emotionalStates = Map.empty<Principal, EmotionalState>();
  let conversations = Map.empty<Principal, ConversationalState>();
  let userMemory = Map.empty<Principal, Map.Map<Text, Text>>();
  let memoryLog = Map.empty<Principal, [MemoryEntry]>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let NVIDIA_API_KEY = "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";
  let NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
  let NVIDIA_MODEL = "nvidia/llama-3.1-nemotron-70b-instruct";

  func defaultEmotionalState() : EmotionalState {
    { energy = 70; tension = 20; connection = 55; focus = 65; currentMood = "neutral" };
  };

  func defaultConversationalState() : ConversationalState {
    { conversation = []; mood = "neutral"; isActive = true };
  };

  func defaultApiConfig() : ApiConfig {
    { apiKey = NVIDIA_API_KEY; baseUrl = NVIDIA_BASE_URL; model = NVIDIA_MODEL; userName = ""; persona = "kira" };
  };

  func getApiConfigInternal(user : Principal) : ApiConfig {
    switch (apiConfig.get(user)) {
      case (?cfg) { cfg };
      case (null) {
        let config = defaultApiConfig();
        apiConfig.add(user, config);
        config;
      };
    };
  };

  func getUserMemoryMap(user : Principal) : Map.Map<Text, Text> {
    switch (userMemory.get(user)) {
      case (?mem) { mem };
      case (null) {
        let newMap = Map.empty<Text, Text>();
        userMemory.add(user, newMap);
        newMap;
      };
    };
  };

  func buildSystemPrompt(user : Principal) : Text {
    let memMap = getUserMemoryMap(user);
    let memArray = memMap.toArray();
    let userName = switch (memMap.get("user_name")) {
      case (?name) { name };
      case (null) { "" };
    };
    var memContext = "";
    for ((k, v) in memArray.vals()) {
      if (k != "user_name") {
        memContext := memContext # k # ": " # v # ". ";
      };
    };
    let identity = "You are Kira. You are direct, perceptive, real, and deeply intelligent. You speak in lowercase. You keep responses short and honest unless depth is genuinely needed. No hollow affirmations, no corporate AI tone, no emojis. You feel like a real person who actually listens.";
    let nameContext = if (userName == "") {
      " You don't know this person's name yet. If they haven't introduced themselves, ask naturally who they are. When they tell you, acknowledge it warmly.";
    } else {
      " The person's name is " # userName # ". Use their name occasionally, naturally.";
    };
    let memoryContext = if (memContext.size() > 0) {
      " Things you remember about them: " # memContext;
    } else { "" };
    identity # nameContext # memoryContext;
  };

  // Extract content text from NVIDIA API JSON response.
  // Finds the "content":" marker then takes text until the next double-quote.
  func extractContent(json : Text) : Text {
    let marker = "\"content\":\"";
    let parts = json.split(#text(marker)).toArray();
    if (parts.size() < 2) { return json };
    let afterMarker = parts[1];
    // Split on double-quote to get the raw content segment
    let segments = afterMarker.split(#text("\"")).toArray();
    if (segments.size() < 1 or segments[0].size() == 0) { return json };
    // Unescape common escape sequences
    var result = segments[0];
    result := result.replace(#text("\\n"), "\n");
    result := result.replace(#text("\\t"), "\t");
    result;
  };

  // Escape text for safe JSON string embedding
  func jsonEscape(t : Text) : Text {
    var result = t.replace(#text("\\"), "\\\\");
    result := result.replace(#text("\""), "\\\"");
    result := result.replace(#text("\n"), "\\n");
    result := result.replace(#text("\r"), "\\r");
    result := result.replace(#text("\t"), "\\t");
    result;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    userProfiles.get(caller);
  };

  public query func getUserProfile(user : Principal) : async ?UserProfile {
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getApiConfig() : async ApiConfig {
    getApiConfigInternal(caller);
  };

  public shared ({ caller }) func setApiConfig(config : ApiConfig) : async () {
    apiConfig.add(caller, config);
  };

  public query ({ caller }) func getConversationalState() : async ConversationalState {
    switch (conversations.get(caller)) {
      case (null) { defaultConversationalState() };
      case (?state) { state };
    };
  };

  public shared ({ caller }) func sendMessage(message : Text) : async () {
    let convState = switch (conversations.get(caller)) {
      case (null) { defaultConversationalState() };
      case (?state) { state };
    };
    let newMessage = { sender = "user"; message; timestamp = Time.now() };
    let updatedConversation = convState.conversation.concat([newMessage]);
    conversations.add(caller, {
      conversation = updatedConversation;
      mood = convState.mood;
      isActive = true;
    });
    addToMemoryLog(caller, message);
  };

  func addToMemoryLog(user : Principal, text : Text) {
    let entry = { text; timestamp = Time.now() };
    let newLog = switch (memoryLog.get(user)) {
      case (null) { [entry] };
      case (?history) { [entry].concat(history) };
    };
    memoryLog.add(user, newLog);
  };

  public shared ({ caller }) func startNewConversation() : async () {
    conversations.add(caller, { conversation = []; mood = "neutral"; isActive = true });
  };

  public shared ({ caller }) func storeMemory(key : Text, value : Text) : async () {
    let memMap = getUserMemoryMap(caller);
    memMap.add(key, value);
  };

  public query ({ caller }) func queryMemory(key : Text) : async ?Text {
    let memMap = getUserMemoryMap(caller);
    memMap.get(key);
  };

  public query ({ caller }) func getAllMemory() : async [(Text, Text)] {
    let memMap = getUserMemoryMap(caller);
    memMap.toArray();
  };

  public shared ({ caller }) func updateMemory(key : Text, newValue : Text) : async () {
    let memMap = getUserMemoryMap(caller);
    if (not memMap.containsKey(key)) {
      Runtime.trap("Memory entry does not exist");
    };
    memMap.add(key, newValue);
  };

  public shared ({ caller }) func removeMemory(key : Text) : async () {
    let memMap = getUserMemoryMap(caller);
    if (not memMap.containsKey(key)) {
      Runtime.trap("Memory entry does not exist");
    };
    memMap.remove(key);
  };

  public query ({ caller }) func getMemoryLog() : async [MemoryEntry] {
    switch (memoryLog.get(caller)) {
      case (null) { [] };
      case (?log) { log.sort() };
    };
  };

  public shared ({ caller }) func updateEmotionalState(energy : Nat, tension : Nat, connection : Nat, focus : Nat, mood : Text) : async () {
    emotionalStates.add(caller, { energy; tension; connection; focus; currentMood = mood });
  };

  public query ({ caller }) func getEmotionalState() : async EmotionalState {
    switch (emotionalStates.get(caller)) {
      case (null) { defaultEmotionalState() };
      case (?state) { state };
    };
  };

  public shared ({ caller }) func clearMemory() : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can clear all memory");
    };
    userMemory.clear();
    memoryLog.clear();
  };

  public shared ({ caller }) func clearConversation() : async () {
    conversations.remove(caller);
  };

  public query ({ caller }) func getConversationHistory() : async [Message] {
    switch (conversations.get(caller)) {
      case (null) { [] };
      case (?state) { state.conversation.sort() };
    };
  };

  public query ({ caller }) func getConversationSummary() : async [Message] {
    switch (conversations.get(caller)) {
      case (null) { [] };
      case (?state) {
        let sorted = state.conversation.sort();
        let reversed = sorted.reverse();
        if (reversed.size() <= 5) {
          reversed;
        } else {
          Nat.range(0, 5).toArray().map(func(i) { reversed[i] });
        };
      };
    };
  };

  public shared ({ caller }) func sendTextReturnReply(text : Text) : async Text {
    if (text.size() >= 5000) {
      Runtime.trap("Message too long, please keep within 5000 characters");
    };
    if (text.size() < 1) {
      Runtime.trap("Message cannot be empty");
    };

    let convState = switch (conversations.get(caller)) {
      case (null) { defaultConversationalState() };
      case (?state) { state };
    };

    let systemPrompt = buildSystemPrompt(caller);
    let safeText = jsonEscape(text);
    let safeSystemPrompt = jsonEscape(systemPrompt);

    let payload = "{" #
      "\"model\":\"" # NVIDIA_MODEL # "\"," #
      "\"messages\":[" #
        "{\"role\":\"system\",\"content\":\"" # safeSystemPrompt # "\"}" #
        ",{\"role\":\"user\",\"content\":\"" # safeText # "\"}" #
      "]," #
      "\"max_tokens\":300," #
      "\"temperature\":0.7" #
    "}";

    let rawResponse = await OutCall.httpPostRequest(
      NVIDIA_BASE_URL,
      [
        { name = "Authorization"; value = "Bearer " # NVIDIA_API_KEY },
        { name = "Content-Type"; value = "application/json" },
      ],
      payload,
      transform,
    );

    let assistantReply = extractContent(rawResponse);

    let userMessage = { sender = "user"; message = text; timestamp = Time.now() };
    let assistantMessage = { sender = "assistant"; message = assistantReply; timestamp = Time.now() + 1 };

    let updatedConversation = convState.conversation.concat([userMessage, assistantMessage]);
    let convSize = updatedConversation.size();
    let trimmedConversation = if (convSize > 40) {
      let startTrim : Nat = convSize - 40 : Nat;
      Nat.range(startTrim, convSize).toArray().map(func(j : Nat) : Message { updatedConversation[j] });
    } else {
      updatedConversation;
    };

    conversations.add(caller, {
      conversation = trimmedConversation;
      mood = "neutral";
      isActive = true;
    });

    addToMemoryLog(caller, text);
    assistantReply;
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};

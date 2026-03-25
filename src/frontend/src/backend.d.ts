import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface EmotionalState {
    focus: bigint;
    currentMood: string;
    tension: bigint;
    connection: bigint;
    energy: bigint;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface ApiConfig {
    userName: string;
    model: string;
    baseUrl: string;
    persona: string;
    apiKey: string;
}
export interface Message {
    sender: string;
    message: string;
    timestamp: Time;
}
export interface MemoryEntry {
    text: string;
    timestamp: Time;
}
export interface ConversationalState {
    mood: string;
    conversation: Array<Message>;
    isActive: boolean;
}
export interface UserProfile {
    name: string;
}
export interface http_header {
    value: string;
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearConversation(): Promise<void>;
    clearMemory(): Promise<void>;
    getAllMemory(): Promise<Array<[string, string]>>;
    getApiConfig(): Promise<ApiConfig>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getConversationHistory(): Promise<Array<Message>>;
    getConversationSummary(): Promise<Array<Message>>;
    getConversationalState(): Promise<ConversationalState>;
    getEmotionalState(): Promise<EmotionalState>;
    getMemoryLog(): Promise<Array<MemoryEntry>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    queryMemory(key: string): Promise<string | null>;
    removeMemory(key: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(message: string): Promise<void>;
    sendTextReturnReply(text: string): Promise<string>;
    setApiConfig(config: ApiConfig): Promise<void>;
    startNewConversation(): Promise<void>;
    storeMemory(key: string, value: string): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateEmotionalState(energy: bigint, tension: bigint, connection: bigint, focus: bigint, mood: string): Promise<void>;
    updateMemory(key: string, newValue: string): Promise<void>;
}

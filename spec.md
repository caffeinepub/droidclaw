# DroidClaw / Kira

## Current State
Backend sendTextReturnReply requires #user role via access control. Anonymous callers get #guest role and are rejected — causing the "failed to send" error. Additionally, the NVIDIA API response is stored raw (full JSON) instead of parsing out the actual content text.

## Requested Changes (Diff)

### Add
- Content extraction helper to parse NVIDIA API JSON response and return only the message text
- JSON escape helper to prevent malformed payloads

### Modify
- Remove hasPermission guards from all user-facing public functions
- Keep admin guard only for clearMemory
- Store parsed content (not raw JSON) as assistant message

### Remove
- Unauthorized traps on user-facing functions

## Implementation Plan
1. Add extractContent and jsonEscape helpers in main.mo
2. Remove all hasPermission(#user) checks from public functions
3. Use parsed content when storing assistant message and returning reply

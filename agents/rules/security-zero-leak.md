# Zero Data Leak Security Rules

Puttu handles upstream cloud storage credentials and scoped API keys. Every layer must uphold a **0% data leak** standard.

## Invariants

1. **Envelope Encryption for Provider Credentials**:
   - Encrypt upstream secrets (AWS S3, Cloudinary, Supabase) with AES-256-GCM envelope encryption (per-connection DEK wrapped by master KEK) bound to `workspaceId:connectionId` before writing to PostgreSQL.
2. **Irreversible API Key Storage**:
   - Store only a non-sensitive lookup `keyPrefix` and a salted/peppered HMAC-SHA256 `keyHash`, verified via `timingSafeEqual`. Show the plaintext key once at creation.
3. **Strict Path Canonicalization**:
   - Normalize all caller-supplied `virtualPath` inputs against the key's `folderPrefix` before signing or calling upstream providers. Reject `..`, null bytes, backslashes, and encoded traversal.
4. **No Secret Exposure Across Boundaries**:
   - Never expose `credentialEnvelope`, `keyHash`, master keys, or raw provider tokens in DTOs, HTTP responses, Next.js `NEXT_PUBLIC_*` env vars, React props, logs, or error messages.
   - Never read `process.env` or `import.meta` directly outside `packages/env`; consume validated environment variables exclusively via `@puttu/env/api`, `@puttu/env/db`, or `@puttu/env/web`.
5. **Redacted Logs & Sanitized Errors**:
   - Pass structured log metadata through redaction helpers (`[REDACTED]` for `authorization`, `x-puttu-key`, `secret`, `token`, `password`) and return sanitized error contracts to callers.

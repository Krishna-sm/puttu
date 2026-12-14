# Puttu — System Design & Ideation

This document outlines the conceptual design, data flows, security invariants, and expected outputs of **Puttu**. It intentionally avoids coupling to specific implementation packages so contributors can reason about behavior, write thorough tests, and evolve components cleanly.

---

## 1. Design Goals

1. **Zero Data Leak (0% Tolerance)**: Upstream provider credentials, master encryption keys, and raw API key secrets never leave trusted server boundaries.
2. **Uniform Multi-Provider Abstraction**: Applications interact with one consistent workflow regardless of which external storage provider stores the file.
3. **Predictable File Organization & Expiry**: Every key enforces deterministic folder confinement and lifecycle expiration.
4. **Fully Typed & Testable Boundaries**: Every input, policy rule, state transition, and output has an explicit contract that can be tested in isolation.
5. **Open-Source Clarity**: Features are self-contained and easy for contributors to understand, extend, and verify.

---

## 2. Conceptual System Flow

```text
  [ Application / Developer ]
        │  (Scoped API Key + Relative Virtual Path)
        ▼
  ┌──────────────────────────────────────────────────────┐
  │                 Puttu Policy & API Gate               │
  │  1. Verify API key authenticity, expiry & revocation  │
  │  2. Check action scope, file size & media type        │
  │  3. Canonicalize path & enforce folder confinement    │
  │  4. Compute / cap file expiry (TTL)                   │
  └──────────────────────────┬───────────────────────────┘
                             │
              ┌──────────────┴──────────────┐
              ▼                             ▼
  ┌───────────────────────┐     ┌───────────────────────┐
  │  Authoritative State   │     │ Ephemeral Provider    │
  │  - File metadata & TTL │     │ Execution             │
  │  - Encrypted creds     │     │ - Unwrap creds in RAM │
  │  - Hashed API keys     │     │ - Issue signed URL    │
  │  - Redacted audit log  │     │ - Discard creds       │
  └───────────────────────┘     └───────────┬───────────┘
                                            ▼
                                ┌───────────────────────┐
                                │   Upstream Storage    │
                                │  (S3 / Media / Bucket)│
                                └───────────────────────┘
```

---

## 3. Core Ideations & Expected Outputs

### 3.1 Credential Vault Ideation

- **Idea**: Upstream provider credentials are encrypted using a layered envelope model (a per-connection data key wrapped by a server master key, bound to the owning workspace).
- **Expected Output**:
  - Persisting a connection produces only ciphertext and non-secret display attributes (such as region or bucket label).
  - Decryption occurs strictly in memory during an authorized storage action and is discarded immediately after signing or deleting.
  - Cross-workspace decryption attempts fail cryptographically.

### 3.2 Scoped API Key Ideation

- **Idea**: API keys follow a split `prefix + secret` structure. Only the non-sensitive lookup prefix and a keyed cryptographic hash are retained.
- **Expected Output**:
  - At creation time, the full key is returned once.
  - At verification time, lookup uses the prefix and validates the full token in constant time.
  - Expired, revoked, or workspace-disabled keys fail with a standardized unauthorized/forbidden response.

### 3.3 Path Canonicalization & Confinement Ideation

- **Idea**: Callers never provide full bucket keys—only a logical `virtualPath`.
- **Expected Output**:
  - Null bytes, backslashes, relative traversal segments (`..`), and encoded traversal attempts are rejected before reaching any storage adapter.
  - Valid paths normalize cleanly under `<workspace>/<key-folder-prefix>/<virtual-path>`.
  - Two API keys on the same bucket with different folder prefixes cannot observe or mutate each other's objects.

### 3.4 Upload, Access, and Expiry Lifecycle Ideation

- **Idea**: Every file follows an explicit state machine: `PENDING -> ACTIVE -> EXPIRED -> PURGED`.
- **Expected Output**:
  - **Upload Intent**: Validates policy (scope, size, media type, TTL), records `PENDING` metadata, and returns a short-lived upload target.
  - **Completion**: Confirms the upload and activates the file (`ACTIVE`) with its computed `expiresAt`.
  - **Read / Download**: Verifies `expiresAt` synchronously; if expired, immediately returns a gone/expired error and never issues a download URL.
  - **Download URL Bounding**: Any generated download URL expires no later than the file's remaining lifetime.
  - **Purge**: Expired objects are deleted from the upstream provider and recorded as `PURGED` in the audit trail.

### 3.5 Sanitized Errors & Observability Ideation

- **Idea**: Operational failures must remain debuggable without ever echoing sensitive headers, tokens, or upstream provider errors to callers or log sinks.
- **Expected Output**:
  - Every request carries a correlation identifier.
  - Unexpected internal failures return a safe, generic public error contract while logs automatically mask secret keys, authorization headers, and token strings.

---

## 4. Testability Expectations

Any implementation of Puttu should verify these invariants through automated tests:

1. **Contract Tests**: Request and response payloads reject malformed inputs and strip undeclared internal fields.
2. **Security Invariant Tests**: Encryption binds to tenant context, API key verification is timing-safe, traversal paths are blocked, and log redaction strips secrets.
3. **Lifecycle & Expiry Tests**: Expired keys and expired files fail access immediately; TTL values cannot exceed key maximums.
4. **Isolation Tests**: Operations scoped to one workspace or folder prefix cannot read, list, update, or delete records in another.

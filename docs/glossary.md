# Puttu — Generic Domain Glossary

Shared vocabulary for Puttu contributors. Definitions describe domain concepts and expected system behavior independent of any specific library, framework, or package layout.

---

## 1. Tenancy & Governance

### Workspace

The primary isolation boundary owning storage connections, API keys, files, and audit history. No operation may cross workspace boundaries.

### Contributor / Operator

A user or administrator managing a workspace's connections, policies, and access keys through the control plane.

---

## 2. Storage & Credentials

### Storage Provider

An external file or media storage service integrated with Puttu (for example: object storage, media transformation platforms, or managed storage buckets).

### Storage Connection

A workspace configuration linking Puttu to one external storage provider account or bucket, paired with non-secret display metadata and encrypted credentials.

### Write-Only Credential

Any upstream provider secret (access keys, API secrets, service keys) accepted during connection setup or rotation. Expected output: encrypted immediately, usable only inside server execution, and never returned or logged afterward.

---

## 3. Access Control & Organization

### Scoped API Key

A bearer credential issued against a single storage connection that enforces where files may be stored, which operations are allowed, and how long files remain valid.

### Key Prefix

A short, non-sensitive identifier visible in lists and audit trails used to recognize an API key without revealing its secret value.

### Folder Prefix (Confinement Root)

A mandatory virtual directory path assigned to an API key. All file paths supplied with that key are normalized relative to this root so callers cannot access sibling directories.

### Virtual Path

The relative path provided by an application developer (for example, `invoices/2026/receipt.pdf`). It never exposes internal bucket structure or upstream account details.

### Resolved Object Key

The canonical, traversal-free storage key constructed by Puttu from the workspace boundary, the key's folder prefix, and the validated virtual path.

### Permission Scope

A granular capability granted to an API key—such as reading metadata/downloads, creating uploads, listing files, or deleting files.

---

## 4. File Lifecycle & Expiry

### File Record

The authoritative metadata entry tracking a file's virtual path, media type, byte size, lifecycle state, and expiration timestamp.

### Time-To-Live (TTL)

The authorized lifespan of a file. Keys can define both a default TTL (when callers omit one) and a maximum TTL (the hard upper limit callers cannot exceed).

### Lifecycle States

- **Pending**: An upload authorization has been issued; upload completion is not yet confirmed.
- **Active**: The file is confirmed and accessible within its authorized lifetime.
- **Expired**: The expiration time has passed; reads and downloads are immediately rejected.
- **Purged**: The object has been removed from the upstream storage provider and retained only as a non-sensitive audit tombstone.

### Short-Lived Transfer Authorization

A time-bounded upload or download instruction issued by Puttu after policy verification, allowing direct or brokered transfer without exposing master credentials.

---

## 5. Security & Quality Concepts

### Zero-Leak Invariant

The rule that upstream provider secrets, unhashed API keys, master encryption keys, and cross-tenant data must never appear in responses, client bundles, error payloads, or logs.

### Contract Boundary

An explicit, typed input/output schema separating external callers from internal domain logic so invalid data is rejected early and sensitive internal fields are never serialized.

### Audit Trail

An append-only record of sensitive actions (connection changes, key issuance/revocation, file creation, expiry, purge, and access denials) with all secret values redacted.

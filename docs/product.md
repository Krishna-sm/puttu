# Puttu — Product Ideation & Expected Outcomes

**Puttu** is an open-source, centralized file management and storage authorization platform. It lets teams and developers connect external cloud storage services once, organize access through scoped API keys, enforce deterministic file expiry, and interact through a unified API—without ever exposing upstream provider credentials.

> This document describes product ideas and expected system outcomes in a stack- and package-independent way so any contributor can understand, test, or extend Puttu regardless of implementation choices.

---

## 1. Core Problem

Applications frequently store media and documents across multiple cloud providers (object storage, media CDNs, managed storage buckets). Doing this directly from application code creates recurring problems:

1. **Credential Exposure**: Raw cloud secrets end up copied into environment files, client services, and CI runners. Leaking one secret exposes an entire storage account.
2. **Coarse Access Boundaries**: Most storage providers do not make it trivial to issue developer keys confined to a specific folder prefix, MIME allowlist, size limit, and mandatory file TTL at the same time.
3. **Uncontrolled File Retention**: Temporary uploads (invoices, verification documents, exports, preview assets) often remain stored indefinitely because expiry is handled inconsistently or forgotten.
4. **Fragmented Developer Experience**: Switching or combining providers forces application teams to maintain separate integration logic for every storage vendor.

---

## 2. Product Ideations & Expected Output

### 2.1 Centralized Provider Connection

- **Ideation**: A workspace owner registers one or more external storage providers (such as S3-compatible object stores, media platforms, or managed buckets) with connection credentials in a single control plane.
- **Expected Output**:
  - Credentials are validated on registration and stored in encrypted form at rest.
  - Once saved, raw secrets are **never** readable again through any interface, API response, or log.
  - Disabling or rotating a connection immediately affects all downstream operations without requiring application code changes.

### 2.2 Scoped API Keys & File Organization

- **Ideation**: After configuring a provider connection, developers create purpose-built API keys tailored to each application, environment, or tenant—defining a mandatory folder/prefix, allowed actions, size/media constraints, and file expiry rules.
- **Expected Output**:
  - Every API key is issued with a one-time visible secret; subsequent listings show only a non-sensitive key identifier and policy summary.
  - Any file operation made with an API key is automatically confined to that key's folder/prefix; attempts to escape the folder boundary are rejected.
  - Uploads violating size, media type, or permission rules are blocked before storage transfer begins.

### 2.3 Deterministic File Expiry & Lifecycle

- **Ideation**: Every file managed through Puttu can carry a bounded lifetime (either inherited from its API key's default TTL or explicitly supplied within the key's maximum allowed TTL).
- **Expected Output**:
  - Once a file's expiration time is reached, access requests are denied immediately—even before background cleanup finishes.
  - Expired objects are deleted from the upstream storage provider and transitioned to a purged audit state.
  - Authorized callers can inspect, extend (within key limits), or manually delete files before expiration.

### 2.4 Unified Developer Interface (REST API & Client Integration)

- **Ideation**: Applications integrate with Puttu using only a scoped Puttu API key over standard HTTP endpoints or a lightweight client interface, remaining unaware of which upstream storage provider holds the bytes.
- **Expected Output**:
  - Callers request short-lived upload and download authorizations using logical relative paths (e.g., `avatars/user-1.png`).
  - Puttu resolves the target provider, enforces authorization and expiry rules, and returns a time-bounded transfer instruction.
  - Switching a workspace's underlying storage provider requires zero changes to downstream application calls.

### 2.5 Zero-Leak Guarantee

- **Ideation**: Puttu is designed around a **0% data leak** assumption—even if an application key is compromised or an error occurs mid-request, upstream credentials and sibling folders remain protected.
- **Expected Output**:
  - Compromising a scoped API key exposes only the operations, folder prefix, and lifetime granted to that key—never master provider secrets or other workspaces/folders.
  - Error responses and operational logs never contain raw credentials, bearer secrets, or internal stack traces.

---

## 3. Open-Source Contributor Philosophy

- **Open by Design**: Anyone can contribute new provider concepts, security improvements, test cases, or architectural proposals.
- **Knowledge & Code Together**: Features are shaped by clear domain rules, strict type contracts, and automated tests so contributors can verify expected outputs reliably.
- **No Vendor Lock-In**: Product behavior is defined by uniform contracts and outcomes rather than any single storage vendor or framework.

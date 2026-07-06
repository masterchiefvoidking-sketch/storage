# Non-Goals

Storage is intentionally narrow. This document states what storage explicitly does **not** do.

## Storage Does Not Know Business Meaning

Storage persists JSON blobs. It does not know whether a record is a note, a task, a contact, or a journal entry. Interpreting `data` is the job of contracts and application layers.

## Storage Does Not Perform Search

There is no query engine, no full-text index, no filtering API. To find records, read them and search in application code — or use the future **search** repository.

## Storage Does Not Authenticate Users

Storage has no concept of users, sessions, or credentials. Any process with filesystem access can read and write storage files.

## Storage Does Not Decide Permissions

There is no access control, no read/write ACLs, no role-based restrictions. Filesystem permissions are the only gate.

## Storage Does Not Replace Memory

**Memory** will later decide which records are important, salient, or frequently accessed. Storage saves everything it is asked to save without prioritization.

## Storage Does Not Assign Identity

Record IDs are provided by callers. The **identity** repository will later own ID generation, resolution, and reference integrity.

## Storage Does Not Validate Business Schemas

`validateStorageRecord()` checks structural shape (id, collection, dates, status). It does not validate that `data` conforms to a domain schema. That belongs to **contracts**.

## Storage Does Not Sync to the Cloud

No remote replication, no conflict resolution, no multi-device coordination. Local filesystem only.

## Storage Does Not Run as a Server

No HTTP API, no WebSocket, no gRPC. This is a library imported by Node.js applications.

## Storage Does Not Provide Transactions

No atomic multi-record writes, no rollback, no isolation levels. Each write is an independent file operation.

## Storage Does Not Encrypt Data

Records are stored as plain JSON. Encryption at rest is a future concern for a separate security layer.

## Storage Does Not Schedule Operations

No cron jobs, no background workers, no automatic backup rotation. Callers invoke operations explicitly.

## Storage Does Not Transform Data During Migration

Migration helpers record metadata only. Data transformation logic belongs to application code.

## Summary

Storage stores things. It does not decide meaning, importance, access, or interpretation. Keep it narrow. Build higher-level capabilities in their own repositories.

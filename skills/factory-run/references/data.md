# Preserve the relationship and the last accepted write

Use this when changing stored meaning, keys, relationships or overlapping writers. Start with the business fact a reader must still recover. A compatible optional description with no old values to convert needs no backfill. If **all** callers and jobs can switch together and downtime and recovery fit the agreed limits, compare a single atomic switch before designing coexistence.

## Decide what must agree

Suppose export requests move from `owner_key` to `owner_id`. Two organisations both use key `7` for different owners. Derive expected request, organisation and owner pairs independently from trusted records and accepted changes. Swapping owners preserves counts and may even satisfy a foreign key. Match within the organisation; check historical reuse, missing and ambiguous references. Resolve from policy or isolate unresolved mappings, never guess a replacement owner.

Check uniqueness, relationship constraints and transaction isolation against concurrent reads and transfers. If the store cannot enforce the relationship, identify the writer that does and how to detect orphans. For a tenant's time-ordered list, compare the current query plan with an index starting with tenant and sort key under representative skew. Include space and write cost. A fast lookup doesn't prove ownership.

## Follow one record through coexistence

- **Old representation authoritative.** Add a compatible destination that tolerates unmigrated rows. Check old readers, writers and delayed jobs on the expanded schema. Where possible update both representations in one transaction. An old writer may still update only the original; capture those changes or reconcile under a write barrier before switching. Two independent writes can diverge.
- **Copy while writes continue.** Suppose the copy reads owner A at revision 8, then a transfer to B commits at 9. Condition the update on the observed source revision and re-read on conflict, or reconcile against current authoritative records with a protected final handoff. A second unprotected read still races. Use source commit order, not worker finish time. The expected owner is B.
- **Switch authority.** Establish when the last old-only writer, including queued retries, has stopped or is safely translated. Bring the destination through that source position and compare relationships, missing and extra records and latest revisions at a common point. Switch readers only where the new path agrees. Make the new writer authoritative without a gap or two competing authorities. Check writes made after the switch through each still-supported reader.
- **Retire only when safe and authorised.** Use actual usage, outstanding job versions and the rollback window to establish that nothing needs the old form. Don't make permanent dual writes the price of a temporary transition. A migration tool's approval alone cannot show the last reader is gone.

## Distinguish restart from rollback

On an isolated representative engine with synthetic records, separate two interruptions. Commit a row but interrupt before saving progress: resume from the durable cursor in a stable unique order, preserving its type, and verify replay leaves one intended effect. Never advance durable progress past unfinished work. Then change a row **behind** the saved cursor: a forward scan can finish successfully and still miss that write. Verify change capture or final reconciliation restores B, not just that the cursor reached the end. Recheck tenant isolation and any downstream effects after repair.

Before cutover, stopping the copy may suffice while the old path remains current. After cutover, accept another transfer to C. Can the previous reader see C? If not, keep the current authority, prevent competing writes, translate and reconcile the delta before routing back. If conversion loses meaning, prefer a verified forward repair or isolated restore with replay within authorised loss and downtime. Recreating an empty column or reverting code doesn't recover C.

If the cutover fails midway, name who isolates a stale copy and verify the next read: query the previous reader right after the interruption and confirm it returns neither a stale nor a lost value before any rollback is run.

Check the actual engine version's transactional schema support, lock duration, rebuild space, write interruption, replica lag and recovery time. If limits are exceeded, revise the operation or switch strategy and repeat the affected checks. Without a representative engine, report those limits unverified. This is not permission for a live migration or destructive cleanup.

Method credits (MIT): staged compatibility from addyosmani/agent-skills `57d90c8`, removal safety from ankane/strong_migrations `6556c57`, and the distinction between doing work and updating a cursor from Shopify/job-iteration `e72d7d5`. Use the project's own migration and recovery mechanisms.

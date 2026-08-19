# Spikes

A spike is a **time-boxed investigation that produces a written finding, not shippable code.** Its output is a document; any code written during it is thrown away.

## Rules

1. **Time-boxed before it starts.** The box is not extended because the answer is interesting.
2. **The question is written first**, along with what would count as an answer. A spike without a written question becomes an afternoon of reading.
3. **Decision criteria are fixed before measuring.** This is what stops the result from being rationalised afterwards.
4. **The write-up includes the numbers that contradicted expectations.** Especially those — they are the whole reason for measuring rather than deciding.
5. **Spike code is deleted.** If it turns out to be useful, it is rewritten properly under the normal standards.

## Naming

`YYYY-MM-topic.md`

## Planned

| Spike            | Question                                                                                                                             | Phase | Criteria defined in                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----- | --------------------------------------------------------------- |
| Shell comparison | Tauri or Electron, measured on rendering fidelity, cold start, size, and file-association reliability across three operating systems | 3     | [ADR-0001](../architecture/decisions/ADR-0001-runtime-shell.md) |

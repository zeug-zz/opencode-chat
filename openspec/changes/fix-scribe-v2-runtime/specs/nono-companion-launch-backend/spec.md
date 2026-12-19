# Spec Delta

## ADDED Requirements

### Requirement: Nono preflight does not depend on unused command output
Nono profile-show and version preflight SHALL determine success from bounded command completion and exit status without buffering unused output. Profile-list output SHALL be parsed under a 64 KiB limit, with limit exhaustion reported distinctly from other preflight failures.

#### Scenario: Profile show and version output exceed the former buffer
- **WHEN** `nono profile show` or `nono --version` exits successfully but emits more than 4 KiB
- **THEN** preflight SHALL succeed based on the exit status
- **AND** SHALL NOT fail because unused output exceeded a capture limit

#### Scenario: Profile-list output remains within its bound
- **WHEN** `nono profile list` emits at most 64 KiB and exits successfully
- **THEN** preflight SHALL parse only safe profile names from the bounded output

#### Scenario: Profile-list output exceeds its bound
- **WHEN** `nono profile list` emits more than 64 KiB
- **THEN** preflight SHALL fail with the distinct `preflight-output-limit` diagnostic
- **AND** it SHALL NOT select or expose a profile from truncated output

### Requirement: Companion launches use the supported stable V2 version range
The OpenCode client dependency and production `expectedVersion` SHALL target exactly `2.6.3`. Under `stable-v2-forward`, the observed server version SHALL be accepted when it is canonical stable V2 at or above the separate `2.5.0` floor and below `3.0.0`.

#### Scenario: Compatible stable V2 server is accepted
- **WHEN** the companion observes a canonical stable OpenCode `2.5.x` or `2.6.x` server version
- **THEN** the forward policy SHALL accept the server using the `2.5.0` compatibility floor
- **AND** the client dependency and production `expectedVersion` SHALL remain pinned to `2.6.3`

#### Scenario: Older major or below-floor server is rejected
- **WHEN** the companion observes an OpenCode `1.x` or `2.1.x` server version
- **THEN** startup SHALL fail with a bounded version-mismatch result before normal agent operation

#### Scenario: Non-stable or later-major server is rejected
- **WHEN** the companion observes a pre-release version or a version at or above `3.0.0`
- **THEN** startup SHALL fail with a bounded version-mismatch result

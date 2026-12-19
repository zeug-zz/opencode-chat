# Spec Delta

## ADDED Requirements

### Requirement: Recall availability is independent of retention preferences
The companion SHALL resolve the approved Hindsight provider and observe its exact tool inventory independently of `enabled` and `automaticSessionRetention`. When the existing identity, inventory, capability, and backend gates pass, exact recall tools SHALL be available to Chat and Write regardless of either retention setting; retention operations and lifecycle behavior SHALL remain governed by their existing gates.

#### Scenario: Recall works with retention disabled
- **WHEN** the approved provider and complete recall inventory are available while both retention settings are disabled
- **THEN** Chat and Write SHALL receive the exact permitted recall tools
- **AND** retention operations and automatic lifecycle behavior SHALL remain unavailable

#### Scenario: Explicit retention setting does not gate recall
- **WHEN** the approved provider and complete recall inventory are available and `enabled` is false, regardless of `automaticSessionRetention`
- **THEN** Chat and Write SHALL receive the exact permitted recall tools
- **AND** explicit retention tools SHALL remain unavailable

#### Scenario: Automatic retention setting does not gate recall
- **WHEN** the approved provider and complete recall inventory are available and `automaticSessionRetention` is false, regardless of `enabled`
- **THEN** Chat and Write SHALL receive the exact permitted recall tools
- **AND** automatic lifecycle retention SHALL remain unavailable

#### Scenario: Provider resolution or recall inventory is unavailable
- **WHEN** the approved provider cannot be resolved or its exact recall inventory is incomplete
- **THEN** Hindsight recall permissions SHALL be absent
- **AND** ordinary Chat and Write operation SHALL remain available

#### Scenario: Research worker remains outside Hindsight access
- **WHEN** Hindsight recall is available to Chat and Write
- **THEN** `chat-research-worker` SHALL receive no Hindsight tool permissions

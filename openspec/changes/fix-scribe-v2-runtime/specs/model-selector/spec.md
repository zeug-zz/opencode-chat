# Spec Delta

## ADDED Requirements

### Requirement: Persist the selected model per workspace
The host SHALL persist the selected provider, model, and optional variant in workspace-scoped state and restore that choice when it remains available. Updating a model or its effort SHALL update the saved value without rewriting OpenCode configuration.

#### Scenario: Model choice survives reload in its workspace
- **WHEN** a user selects a model and reloads the Scribe webview or restarts the companion in the same workspace
- **THEN** the saved model SHALL be restored when it exists in the provider catalog

#### Scenario: Workspaces retain independent model choices
- **WHEN** a user selects different models in two workspaces
- **THEN** each workspace SHALL restore only its own saved provider, model, and optional variant

#### Scenario: Effort variant is persisted with the model
- **WHEN** a user changes the selected model's supported effort
- **THEN** the workspace selection SHALL store the corresponding optional variant
- **AND** an unset effort SHALL remain omitted

### Requirement: Preserve a valid selection through provider refresh
The selector SHALL resolve its selection from available catalog entries in this order: current in-memory selection, saved workspace selection, configured model, then native default. Missing candidates SHALL be skipped silently, and unavailable saved choices SHALL remain stored without overriding a valid fallback.

#### Scenario: Refresh retains the current available selection
- **WHEN** provider data refreshes while the current in-memory model remains in the catalog
- **THEN** the selector SHALL keep that model selected

#### Scenario: Missing saved model falls back without notice
- **WHEN** the saved workspace model is absent from the catalog
- **THEN** the selector SHALL try the configured model and then the native default
- **AND** it SHALL leave the saved value intact and show no warning or toast

#### Scenario: Recent models do not determine selection
- **WHEN** the selector resolves its initial or refreshed selection
- **THEN** the `Recent` list SHALL remain a quick-recall section only and SHALL NOT override the selection order

### Requirement: Resolve an asynchronously loading provider catalog
The host SHALL distinguish a still-empty startup catalog from a valid catalog, retry readiness within a bounded deadline, and refresh provider data after relevant catalog changes without forwarding raw event payloads to the webview.

#### Scenario: Empty startup catalog later becomes populated
- **WHEN** the native default is null and the provider model list is empty during startup
- **THEN** the host SHALL retry catalog readiness within a bounded deadline before publishing an empty-model state
- **AND** a populated catalog SHALL be published when it becomes available

#### Scenario: No default exists in a populated catalog
- **WHEN** the provider model list is non-empty and the native default is null
- **THEN** the host SHALL treat the catalog as ready and SHALL publish the available models

#### Scenario: Catalog remains empty through the deadline
- **WHEN** the model list remains empty and the native default remains null through the readiness deadline
- **THEN** the host SHALL publish an empty catalog state without treating it as a connection error

#### Scenario: Catalog update refreshes model-dependent availability
- **WHEN** a relevant provider, model, or agent catalog update arrives for the workspace, or has no location
- **THEN** the host SHALL refresh the provider data and expose no raw event payload to the webview
- **AND** a model-dependent reasoning-review binding that previously reported `missing-model` SHALL be retried exactly once on the first catalog update or next non-empty refresh, whichever occurs first

#### Scenario: Update belongs to another workspace
- **WHEN** a location-scoped catalog update belongs to a different workspace
- **THEN** the host SHALL ignore it for the active workspace catalog and SHALL NOT retry model-dependent availability

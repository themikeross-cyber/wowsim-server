# Week 9 automation run log

Scenario: "Integration Webhooks" in Make. A custom webhook named "Graylog Alert" receives a fake Graylog-style alert. The JSON has `event_definition_title` plus `event.timestamp`, `event.source`, `event.priority`, and `event.message`. A filter named "priority" passes only `event.priority = 3`, and "Send an Email" notifies me. All test data is fake (source `test-dc01`), fired from PowerShell.

## Screenshots

- `1-history-list.png`: the run history, real Instant runs, all Success. 2-operation runs went through to the email; 1-operation runs were stopped by the filter.
- `2-run-sent-0317.png`: Dec 8, 2026 3:17:03 PM, priority 3 alert. The filter passed 1 bundle, the email module ran, and the log shows "The bundle passed through the filter."
- `3-run-blocked-0317.png`: Dec 8, 2026 3:17:22 PM, priority 1 alert. The filter passed 0, and the log shows "The bundle did not pass through the filter."

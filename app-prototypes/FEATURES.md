# Prototype feature review

The six layouts share the same client. Use sample data when testing. Mail stays in this browser tab and Ori uses scripted suggestions.

| Area | Available to try | Boundaries |
| --- | --- | --- |
| Mail | Inbox, starred and unread views, conversation history, reply, forward, drafts, Cc and Bcc, file attachments, sent mail, archive, trash and spam | One primary recipient field. No live mailbox or delivery. |
| Organization | Labels, blocking and unblocking senders, snooze, send later, undo send, selecting multiple messages to mark read, archive or trash | Scheduled actions run while the demo stays open. No background service or automatic rules. |
| Search | Search text, use the advanced form or combine `from:`, `to:`, `subject:`, `label:`, `in:`, `is:` and `has:attachment` | Searches the sample mailbox and session changes. |
| Calendar | Week and month views on larger screens, mobile agenda, event creation, editing and deletion, overlapping events, search, contact links and meeting suggestions from mail | The sample calendar starts on April 8, 2026. No recurring events, external invitations or calendar sync. |
| Contacts | Search, add, edit, favorite, email, schedule a meeting and see recent mail and upcoming events | No external address book sync, contact import or contact deletion. |
| Ori | Message summaries, reply drafts, wording suggestions, a daily agenda, free time and contact recaps | Preset responses and local calculations. No connected AI model. |
| Paper artwork | Animated send and receive, Ori thinking, illustrated empty states and four selectable paper friends | Motion can be turned off for delivery. The interface also respects reduced motion. |
| Appearance | Light and dark modes, compact spacing, large text, resizable desktop list, hidden message previews and optional handwriting | Handwriting applies to message text, snippets and the editor. Navigation and most small labels use Inter. Hiding previews does not encrypt mail. |
| Platforms | Web, iOS, Android, macOS, Windows and Linux browser layouts | No installable native clients, system notifications or device integration. |

## Data and privacy

Reloading resets the sample mailbox, drafts, events and contact changes. The paper friend and desktop list width can persist in local browser storage. There is no account sign-in, multi-account service, live mail transport, cross-device sync or end-to-end encryption.

## Review coverage

The screenshot gallery contains 51 states per theme on each phone layout and 49 per theme on each other layout. Larger layouts combine the list and detail panes. The review also checked smaller phones, landscape, tablet widths and wide windows. Sending and receiving were exercised through completion in both themes across all six layouts.

The prototype demonstrates the requested core flows. It does not implement the full feature set or security guarantees of Gmail or Proton Mail.

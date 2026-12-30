# Changelog

All notable changes to get-remote are documented here.

## [2.7.20] - 2026-12-29

### Fixed

- A URL with user:password now sends Basic authorization from stream() and head() instead of dropping it or failing.

## [2.7.19] - 2026-12-29

### Fixed

- file() no longer hangs when the connection drops right after the response starts.

## [2.7.18] - 2026-12-29

### Fixed

- On Node 0.8, a process that loads get-remote now exits; a progress timer kept it alive.

## [2.7.17] - 2026-12-29

### Fixed

- Importing the ES module build from node -e, node -p or a script piped to Node no longer resolves files and dependencies from the current directory (or crashes); it now behaves as it does from a script file.

## [2.7.14]

### Changed

- The final rename of a downloaded file into place is done by the `staged-cache` package (now a dependency). A refused rename still counts as a lost race only when a file is at the destination, and the temporary file is still removed on every outcome.

## [2.7.13] - 2026-11-16

### Fixed

- `file()` now reports a response that is cut off part-way as an error.
- `file()` no longer reports success when the final rename is refused and there is no file at the destination.
- `stream()` now connects to the port given in the URL. Before, a URL with a port did not resolve, because the port was treated as part of the host name.

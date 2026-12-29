# Changelog

All notable changes to get-remote are documented here.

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

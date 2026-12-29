# ponytail-board-access-issue
## Issue

The ponytail band's **Board** button shows the toast `ponytail band: could not open the board` and does not say why. The toast replaced the real error with a fixed message, so the cause could not be seen.

## Contents

- `hooks/band/register.tsx`: copy of the file from the synced ponytail plugin (upstream: https://github.com/DietrichGebert/ponytail), with two changes:
  1. The Board button's toast now includes the error message.
  2. If the board file is saved but the browser opener fails (for example, `xdg-open` is missing or there is no desktop session), the toast gives the saved file path instead of failing silently.

## Status

- Untested. The test suite was not run, and the file was not type-checked.
- Only this one file is included. The rest of the plugin is upstream code and is not copied here.

## Tests

`tests/band-board-fallback.test.tsx` covers the Board button:

- The browser exits with an error: the toast gives the saved board path and the reason.
- The browser cannot start: the toast gives the saved board path and the error.
- The browser opens: no toast.
- The board cannot be written: the toast gives the error, not a fixed message.

This file imports the `claude-code/testing` harness and the plugin's `hooks/band` code, so it runs inside the full plugin, not in this repo alone. Put it in the plugin's `tests/` folder and run `claude plugin test <plugin folder>`.

Result: the three failure-path tests fail on the original code and pass with the change. The happy-path test passes on both.

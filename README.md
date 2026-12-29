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

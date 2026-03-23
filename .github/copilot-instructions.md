# Conway's Game of Life project instructions

You are working on a Conway's Game of Life assignment in this repository.

## Product requirements

Implement the assignment exactly as specified:

- 20x20 grid
- Play / Pause control
- Stop control
- Manual configuration of live cells before the game starts
- Once Play has been pressed for the current run, user input must remain disabled until Stop
- Each new generation must be fetched from the backend
- Backend behavior must be session-based so multiple separate games can exist concurrently
- Add all necessary frontend and backend validations

## Working style

- First discover the repository structure, stack, scripts, test setup, and frontend/backend entry points.
- Prefer existing project patterns over introducing new architecture.
- Keep changes focused and reviewable.
- Do not stop at planning or scaffolding.
- Prefer a smaller fully working solution over a larger incomplete one.
- Do not leave TODOs for core behavior.
- Do not ask for confirmation unless truly blocked by missing repository information.

## Engineering rules

- Use clean, readable code.
- Favor small pure functions where practical.
- Prevent invalid UI and backend state transitions.
- Avoid duplicate intervals, stale closures, duplicate network requests, and frontend/backend state drift.
- Validate inputs defensively.
- Add or update tests using the repository's existing testing stack.

## Required behavior

- Before start: the user can toggle cells freely.
- After Play has been pressed for the current run: the user must not be able to edit the grid, even while paused.
- Play starts or resumes the simulation.
- Pause pauses without losing the current state.
- Stop terminates the current run and resets according to the assignment's expected behavior.
- The browser must not compute generations as the source of truth; each new generation must come from the backend.

## Verification checklist

Before finishing, verify:

- underpopulation
- survival
- overcrowding
- reproduction
- block still life
- blinker oscillator
- glider progression where practical
- play / pause / resume behavior
- stop / reset behavior
- editing disabled after start
- independent sessions
- error handling for failed backend requests

## Final response format

When finished, provide:

1. short repo structure summary
2. files changed
3. key design choices
4. how to run
5. tests added
6. limitations, if any
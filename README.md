# Suzie's law clock

A clock that shows the current time with a law or rule whose citation contains that time, with the matching numbers in bold.

- `index.html`, `style.css`, `clock.js`: the page
- `law_clock.json`: the data. `slots` maps each 24-hour minute (`"15:01"`) to a list of law ids; `laws` holds each law. In `cite_marked`, the numbers in `[brackets]` are the hour and minute and are shown in bold.

When a minute has several laws, one is picked at random, seeded by the date, so every device shows the same law at the same time.

Preview mode: add `#preview` to the address to show a time picker, or `#t-15-01` to jump to a time.

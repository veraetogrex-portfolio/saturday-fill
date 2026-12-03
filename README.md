# Saturday Fill

**Loft sat empty from 3 to 6 PM. One booking request fills the whole evening.**

![Saturday Fill preview](preview.gif)

**Live demo:** [veraetogrex-portfolio.github.io/saturday-fill](https://veraetogrex-portfolio.github.io/saturday-fill/) · **Mockup:** [full-screen version](https://veraetogrex-portfolio.github.io/saturday-fill/mockup/saturday-fill.html)

A photo studio schedule on smoked glass: drag a booking request onto the free hours it asked for, confirm it, and the hours, the utilization ring, revenue and the hall fill up. Real drag and drop with a keyboard path. Vanilla HTML/CSS/JS, zero dependencies.

## Try it

- Grab Mira Sokol's request on the right and drag it over the schedule. The free Loft hours it asked for light up with "3 h fits"; drop it anywhere else and the card flies back.
- Drop it on Loft: the request lands as a pending 15:00 – 18:00 bar and a confirm card opens under it with the price and "Loft after this · 8 of 8 h · full".
- Press Confirm booking. The three hours fill one by one, the utilization ring grows from 62.5% to 75%, booked hours 15 → 18 h, revenue $475 → $535, the week goes 58% → 60%, and Loft is full.
- Press Esc before confirming to put the request back. Decline removes a request without touching the schedule.
- Keyboard: Tab to "Place in Loft", Enter places the request, focus moves to Confirm booking, Enter confirms.
- With reduced motion on, the hours and numbers change at once.

## Use it

Three files, no build step, no dependencies:

```
index.html   markup
style.css    styles
script.js    logic
```

Download the repo and open `index.html`, or copy the three files into your project.

## License

MIT

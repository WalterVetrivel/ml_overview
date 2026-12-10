# Contributing

Thank you for helping. Please read this before you open a pull request.

## One phase, one pull request

Work happens in phases (see the task list). Each phase is one branch, named `phase-N-short-name`, and one pull request to `main`. The next phase starts only after the last one is merged.

Every pull request description says:

- what was built,
- what was left out, and why,
- how to check it,
- screenshots at 375 px and 1280 px wide (from phase 2 on).

## Use current web platform guidance

Before writing HTML, CSS or browser JavaScript, look up the feature in the [modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) skill (for example popovers, dialogs, view transitions, container queries) and follow it. List the guides you used in the pull request.

## Writing rules for page text

The readers are teachers, engineers and students who are new to machine learning, and many read English as a second language.

- Short sentences (under 20 words), one idea per paragraph, active voice.
- Explain each technical term the first time it appears, and add it to the glossary.
- Use the same word for the same thing: feature, label, model, train, test, predict.
- Give two examples for each idea: an everyday one and an engineering one (electronics, embedded systems or chip design).
- British spelling (optimisation, colour). Every number has its unit.
- Say "Simulated data" under every chart that uses the lab data.

Do not use filler. `npm run check:words` warns about these; a person decides:

- Empty openers and closers: "In today's world", "Let's dive in", "In conclusion".
- Inflated words: delve, unlock, unleash, harness, leverage, empower, elevate, seamless, cutting-edge, game-changer, revolutionise, transformative, tapestry, realm, journey.
- Stock patterns: "It's not just X, it's Y", "Whether you're X or Y", rhetorical questions as headings.
- Hype and padding: powerful, amazing, incredibly, "it's important to note that".
- Em dashes, emoji and exclamation marks.

Instead: name the thing, give the number, show the example.

## Security rules

- Never use `{@html}`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` or `new Function`. ESLint blocks them.
- External links must use `https://` and open with `rel="noopener noreferrer"`.
- No third-party scripts, fonts, analytics or CDNs. The Content Security Policy blocks them.
- No phone numbers or email addresses anywhere in the site. `npm run check:personal-data` fails the build if one appears.
- New dependencies need a one-line reason in the pull request.

## Accessibility

The site must meet WCAG 2.2 level AA. The end-to-end tests run axe on every page; also check new interactive parts with the keyboard alone.

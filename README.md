# SDQ 4-17 Node Scoring Tool

A dependency-free Node.js app for the parent-completed Strengths & Difficulties Questionnaire (SDQ) for ages 4-17.

It includes:

- The 25 SDQ questionnaire items
- Parent scoring with reverse-scored items
- Total difficulties, internalising, externalising and impact scores
- Parent 4-band categories
- A browser-based bar chart
- Conditional explanatory paragraphs for strengths and difficulties

## Run

```sh
npm start
```

Then open:

```text
http://localhost:3000
```

You can also run the server directly:

```sh
node server.js
```

## Test

```sh
npm test
```

## Notes

This tool uses parent-completed SDQ 4-17 scoring. It treats the SDQ as a screening questionnaire, not a diagnosis. The wording and scoring should only be used where you have permission to use the SDQ materials.

The scoring module supports pro-rating a subscale when at least 3 of its 5 items have been completed, although the browser form asks for all items before submitting.

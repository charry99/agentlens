# AgentLens

Inspect before you connect. AgentLens is a browser agent and trust inspector for the open agentic web.

Paste or fetch an agent manifest. AgentLens scores identity, purpose, HTTPS endpoint, declared actions, input schemas, permissions, authentication, privacy, owner contact and license. It then explains the verdict and answers safety questions in the browser.

## Run
Open `index.html`, or serve the folder:
`python3 -m http.server 8831`
Then visit http://127.0.0.1:8831

## Test
`node tests/core.test.js`

## Privacy
Inspection runs locally in the browser. Pasted manifests are not uploaded. URL fetch happens only when the user clicks Fetch URL.

## License
MIT

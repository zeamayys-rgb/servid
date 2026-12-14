# Test 03: the link between a local page and Claude Code

A throwaway test for plan step 1. It is not the Servid app.

## The question

Can a local web page send requests to a person's own Claude Code session, and get results back, with no start flag, no API key and no access to Claude credentials?

## The link under test: pull

- A small plugin (`plugin/`) gives Claude Code one skill and one local server (`plugin/server.mjs`, Node, no dependencies).
- The server also serves the test page on this computer only (`http://127.0.0.1:8791/`).
- The page puts requests in a queue. Claude takes them with the tool `next_request`, which waits until a request comes. Claude answers with the tool `report`.
- Nothing is installed. Claude Code loads the plugin folder for one session only.

## Before you start

`node check.mjs` checks the server without Claude Code. It must end with "All 9 checks passed."

## Run the test

The test takes about 45 minutes, most of it waiting. It uses a little of your Claude plan.

1. In a terminal:
   ```bash
   cd ~/Servid/servid/tests/03_link
   ```
   ```bash
   claude --plugin-dir ./plugin
   ```
2. In Claude Code, type `/servid-test:servid`. The test page opens in your browser. It must say "Connected".
3. On the page, do these in order. Wait for "Done" before the next one.

| Step | What to do | What to note |
|---|---|---|
| 1 | Click **Ping** three times | The time in "Done after" |
| 2 | Click **Three steps** | Do the three steps show one by one? |
| 3 | Click **Write a file** | Where does Claude Code ask for permission: in the terminal, on the page, or not at all? What does the page show while it asks? |
| 4 | Type a question under **Ask Claude** and send it | The answer |
| 5 | Wait 3 minutes and touch nothing. Then click **Ping** | What does the terminal show after 2 minutes? Does the ping still arrive? |
| 6 | While Claude waits, type a question in the terminal | Does Claude answer? What does the page say then? Does the loop start again by itself? |
| 7 | Click **Ping in 5 minutes**, then **Ping in 35 minutes**. Leave the session open. | Do both arrive? |
| 8 | Close Claude Code (`/exit`) | What does the page say? |

The server writes every event with its time to `out/link-log.jsonl`. The notes in the last column are the things that the log cannot see.

## Options for a run

Put these in front of the `claude` command:

- `SERVID_NO_OPEN=1`: the page does not open by itself.
- `SERVID_NO_STOP=1`: "Stop the loop" is turned off, for a run with long waits.
- `SERVID_PING_MS=20000`: the time between keep-alive messages, in milliseconds.
- `CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT=60000`: Claude Code's own idle limit for a tool call, in milliseconds. The report used 1 minute to test the limit.

One command starts Claude Code and the loop together: `claude --plugin-dir ./plugin "/servid-test:servid"`.

## The result

The result of the test on 14 December 2026 is in `REPORT.md`, with the research on the other links and its sources.

## What the test does not cover

- Windows, and a laptop without Node.
- A Team plan with managed settings.
- A plugin installed from a marketplace (this test loads a folder).
- The other links: channels, and headless use. See the report.

# Test 03 report: the link between a local page and Claude Code

14 December 2026. One Mac (Apple M2, macOS 26.0.1), Claude Code 2.1.346, Node 24.24.0, a Claude Team seat, model Opus 5.5. Each time was measured once or a few times. This is a test of one link, not a study.

## 1. Result in short

**The pull link works.** A local page can send requests to a person's own interactive Claude Code session and get results back, with no start flag, no API key, no admin setting and no access to Claude credentials.

- A click reaches a waiting Claude in 1 to 2 milliseconds. The page shows the first progress after 1.3 to 2.8 seconds.
- Claude can wait for a long time. After 2 minutes Claude Code moves the waiting call to the background and frees the terminal. A request that comes later still wakes the session.
- A wait needs keep-alive messages. Without them it fails at Claude Code's idle limit.
- A permission question shows only in the terminal. The page cannot see it.
- A request that waits while Claude does not listen is a risk: it takes effect later, when the person no longer means it.

Recommendation: build the first version of Servid on the pull link. Part 7 lists what the real link needs.

**Owner decision after the test (15 December 2026):** the first version of Servid uses the pull link. Channels can be added later. The headless link stays out until Anthropic answers the terms question. This closes the choice in plan step 1.

## 2. The link under test

- A plugin (`plugin/`) gives Claude Code one skill and one local server (`plugin/server.mjs`, Node, no dependencies). Claude Code starts the server itself and talks to it over stdin and stdout (MCP).
- The same server serves the test page on this computer only (`127.0.0.1`).
- The page puts requests in a queue. Claude takes them with the tool `next_request`, which waits until a request comes. Claude answers with the tool `report`.
- Claude Code loaded the plugin folder for one session with `--plugin-dir`. Nothing was installed.
- `node check.mjs` checks the server without Claude Code: 9 checks pass.

## 3. What was run

| Run | What | Session |
|---|---|---|
| 1 | Quick requests from the page: steps, write, ask, ping, stop. Clicked by the owner. | Started by the owner, auto mode |
| 2 | Long waits: a ping after 5 minutes and a ping after 35 minutes | Started by Claude in a terminal tab, auto mode |
| 3 | Idle limit set to 1 minute, no keep-alive messages | Same way |
| 4 | Idle limit set to 1 minute, keep-alive messages every 20 seconds, a ping after 200 seconds | Same way |
| 5 | A write request in manual permission mode | Same way. Claude did not answer the permission question. |

In runs 2 to 5, Claude (the assistant that wrote this report) sent the requests from its own browser pane or with `curl`, and read the terminal tabs. The server logged every event with its time in `out/link-log.jsonl` (not in the repository).

## 4. Results

| Question | Result |
|---|---|
| Does a request reach Claude? | Yes. 1 to 2 ms after the click, when Claude waits. |
| Does progress reach the page? | Yes. "Three steps" showed four progress lines about 0.7 s apart. |
| Does Claude Code give the waiting call a keep-alive token? | Yes, on every call. |
| What happens after 2 minutes of waiting? | After 2 min 5 s Claude Code moved the call to the background. Claude's turn ended. The terminal showed "1 MCP task still running" and a free prompt. On the server the wait stayed open. |
| Does a later request wake the idle session? | Yes. After a wait of 312.6 s (15 keep-alive messages) a ping reached Claude in 2 ms. The terminal showed "MCP task ... completed". Claude answered in 2.3 s and waited again 1 s later. |
| Does a wait survive 30 minutes? | Yes. After a wait of 1,796.8 s (89 keep-alive messages) a ping reached Claude in 5 ms and was done in 3.3 s. This wait ended 3 seconds short of the 30-minute idle limit, so runs 3 and 4 are the proof for the limit itself. |
| Is the idle limit real? | Yes. With the limit at 60 s and no keep-alive messages, the wait failed after 66 s. Claude then called the tool again, about once a minute. |
| Do keep-alive messages hold a wait past the idle limit? | Yes. With the limit at 60 s and a message every 20 s, a wait of 201.5 s held, and the ping was done in 2.9 s. |
| Does Claude Code tell the server when a wait fails at the idle limit? | No. The server learned of it only when Claude's next call replaced the old one. When a session closes, Claude Code does cancel the open wait. |
| Does the plugin's own tool need a permission answer? | No. The skill lists its three tools under `allowed-tools`, and they ran without a question, also in manual mode. |
| Where does a permission question show? | Only in the terminal ("Do you want to proceed?"). The page showed "Working: Started" and nothing else. In auto mode there was no question. |
| Can the person type in the terminal while Claude waits? | Not tested. After the move to the background the terminal showed a free prompt, so it looks possible. Nobody typed there during the test. |
| What does the page show when the session closes? | "Not connected", within 3 seconds. The server stops with the session. |
| What happens to a click when Claude does not listen? | It waits in the queue with no answer. See part 6. |

### Times

| Request | Reached Claude after | First report after | Done after |
|---|---|---|---|
| Three steps (run 1) | 1 ms | 1.4 s | 3.9 s |
| Write a file (run 1, auto mode) | 1 ms | 1.3 s | 3.6 s |
| Ask a question (run 1) | 1 ms | 2.0 s | 3.1 s |
| Ping (run 1) | 1 ms | 1.5 s | 2.0 s |
| Stop the loop (run 1) | under 1 ms | 1.3 s | 1.8 s |
| Ping after a 5-minute wait (run 2) | 2 ms | 2.3 s | 2.3 s |
| Ping after a 200-second wait, idle limit 60 s (run 4) | 2 ms | 2.8 s | 2.9 s |
| Ping after a 30-minute wait (run 2) | 5 ms | 3.3 s | 3.3 s |

About 1 second passes between "Done" and the next waiting call (0.8 to 1.1 s). A click in that gap waits in the queue and is taken at once. None was lost.

## 5. Things seen on the way

- **The trust question.** At the first start in a folder, Claude Code asks whether the person trusts the folder. A requester will see this for each new project folder.
- **The command has the plugin name in front.** The skill `servid` of the plugin `servid-test` is `/servid-test:servid`. A plain `/servid` was not possible in this test.
- **One command can start everything.** `claude --plugin-dir ./plugin "/servid-test:servid"` starts Claude Code and the loop in one step.
- **Two sessions, two pages.** A second session with the same plugin started a second server on another port. Each page talked to its own session.
- **Settings can reach the server.** The plugin's `.mcp.json` passed environment variables to the server by name. Whether the server gets them without this was not tested.
- **The validator.** `claude plugin validate` accepts the folder. It warns about a missing author and licence, which matter for a public plugin directory.

## 6. What went wrong in the first run, and what it shows

The owner clicked "Stop the loop" 4 seconds after "Ping in 35 minutes", so the first run had no long wait. Then four requests arrived with nobody listening. Before the next start, "Stop the loop" was clicked eight times; these clicks also waited in the queue. At the next start Claude answered the four old requests, took the first old stop, and ended the loop again after 14 seconds.

What this shows for the real app:

1. A request must not wait for long. If Claude does not listen, the app should say so at once and not keep the click.
2. A command that ends or cancels something must never wait in a queue.
3. The page must show clearly when Claude does not listen, and how to start again. The test page said "Not listening", and that was easy to miss.

The test server was changed after this: a stop is refused when Claude does not wait.

## 7. What the real link needs

From this test:

1. **Keep-alive messages** on the waiting tool, every 20 seconds or so.
2. **Only one waiting call counts.** A newer call replaces an older one, because Claude Code does not report a wait that failed.
3. **No old requests.** Refuse or expire a request when Claude does not listen. Never keep a stop or a cancel.
4. **A sign for a permission question.** The page cannot see that Claude Code waits for an answer in the terminal. Either Servid allows in advance what it needs (the skill's `allowed-tools` worked here for the plugin's own tools), or a hook tells the local server that a question is open. The hook was not tested.
5. **A token and a host check** on every call from the page, so that another website cannot put a request in the queue. The test server does both.
6. **One address.** Decide how the app finds the running session, and what happens when two sessions open the same project.
7. **State in the project folder**, as the plan says. A session can close at any time. A new session must go on from the files, not from the conversation.

From the docs, not tested here:

- A waiting call has a total limit of about 28 hours unless a setting lowers it.
- A plugin's hooks join the person's own hooks when the plugin is on.

## 8. The other links

| Link | How it works | Why not for the first version |
|---|---|---|
| Channels | The plugin pushes each click into the running session. The docs show a localhost chat built this way. | Research preview. Claude Code must be started with a `--channels` flag, so `/servid` in an open session cannot turn it on. A plugin that is not on Anthropic's list needs a development flag with a warning. Team and Enterprise admins must turn channels on. |
| Headless | The app starts `claude -p` for each request and reads its event stream. | The legal page does not say whether another product may do this on a person's plan sign-in. It says to ask. The terms check treats this as not allowed until Anthropic answers. |
| Agent SDK | The app calls Claude with an API key. | Needs API keys. For a later hosted version. |
| Files only | The app writes request files. Claude checks for them. | The shortest repeat is 1 minute. Hooks cannot be started by a click. |

Channels have one thing that the pull link lacks: they can pass a permission question to the page. If channels leave the preview, or Anthropic lists the Servid plugin, the same local server can add the channel side later. The page and the project files stay the same.

**HyperFrames.** Its desktop app starts the `claude` program headless and uses the person's own sign-in. This comes partly from text inside the app installed on this Mac, which is not documented, so treat it as a hint. It shows that the headless link works in practice. It does not show that Anthropic's terms allow it for Servid. The open-source `hyperframes usage` command reads the Claude sign-in token: Servid must never run it.

### Sources (read on 14 December 2026)

- Channels: https://code.claude.com/docs/en/channels and https://code.claude.com/docs/en/channels-reference
- Time limits on tool calls, and the move to the background: https://code.claude.com/docs/en/mcp
- Plugins: https://code.claude.com/docs/en/plugins/components, https://code.claude.com/docs/en/plugins/install
- Skills and `allowed-tools`: https://code.claude.com/docs/en/skills
- Permissions: https://code.claude.com/docs/en/permissions
- Hooks: https://code.claude.com/docs/en/hooks
- Headless use: https://code.claude.com/docs/en/headless
- Legal and compliance: https://code.claude.com/docs/en/legal-and-compliance
- HyperFrames: the repository `heygen-com/hyperframes` (`docs/studio-app/connect-your-agent.mdx`, `packages/cli/src/utils/harnessUsage.ts`)

## 9. Not tested

- Typing in the terminal while Claude waits for the page, and whether the loop goes on by itself afterwards.
- A wait longer than 30 minutes with the idle limit at its normal value.
- Windows, and a laptop without Node.
- A plugin installed from a marketplace. This test loaded a folder.
- A Team plan with managed settings that limit plugins or tools. The test ran on a Team seat with no such limit seen.
- A long build with many tool calls, and a session long enough for Claude Code to shorten its history.
- Two requests at the same moment, and two sessions on one project.
- The hook for a permission question.
- What Claude reads when a wait fails at the idle limit.
- How much of the plan a waiting session uses. During a wait with keep-alive messages the terminal showed no new work by Claude until a request came, but usage was not measured.

## 10. For the plan

The plan is not edited. These are the changes for the owner to make.

1. "Next build steps", step 1: the link is chosen (owner decision, 15 December 2026): the pull link, with channels as a later addition and the headless link only after Anthropic answers.
2. "The app, screen by screen", Connect: add the trust question of Claude Code, and the state "Claude Code is open but does not listen".
3. "Product shape": the start command will have the plugin name in front (for example `/servid:start`), unless a later test finds a way to a plain `/servid`.
4. "Guardrails" or "Rules for the Build step": Servid never runs `hyperframes usage`.
5. "Open questions": how the app shows a permission question that waits in the terminal.

## 11. Files

- `plugin/`: the test plugin (`server.mjs`, `page.html`, `skills/servid/SKILL.md`, `.mcp.json`, `.claude-plugin/plugin.json`)
- `check.mjs`: the self-check of the server
- `README.md`: how to run the test
- `out/`: the logs and the one file that the test wrote. Not in the repository.

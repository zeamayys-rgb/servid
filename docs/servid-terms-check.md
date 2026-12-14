# Servid: terms check (Anthropic and ElevenLabs)

Checked on 14 December 2026 by Claude, from the public pages named below. This is a reading of published terms, not legal advice. Terms change; check the pages again before a release. For a firm answer on the Claude Code question, ask Anthropic (the legal page gives a "contact sales" link for questions about permitted authentication).

## 1. May Servid work with a person's own Claude Code?

Source: Claude Code documentation, "Legal and compliance" (https://code.claude.com/docs/en/legal-and-compliance), sections "Can customers offer Claude Code in their products?" and "Authentication and credential use".

### What the page says, in short
- Sign-in with a Claude plan (OAuth) is for people who bought a plan, for ordinary use of Claude Code and other Anthropic apps.
- Developers who build a product that uses Claude, the Agent SDK included, should use API keys.
- A third-party developer may not offer Claude.ai login in their own app, may not route requests through a person's Free, Pro, Max or Ultra plan, and may not collect, store or pass on Claude credentials or session tokens.
- A person may sign in to the unmodified Claude Code program with their own plan, also where another product installs or runs Claude Code.
- A product that preinstalls or runs Claude Code must leave the program unmodified, must not remove any of its sign-in methods, and must not pay for or resell Claude usage for its users. Each person signs in with their own account and is billed under their own agreement. This case needs Anthropic's Commercial Terms of Service.
- Plan usage limits assume ordinary use by one person.
- Naming: plain text such as "runs Claude Code" is allowed. Anthropic or Claude Code names and logos may not be part of the product name or logo, or suggest a partnership.

### What this means for Servid
The planned shape fits what the page allows, if we keep to these rules:

1. **Servid is a plugin for Claude Code plus a local web page.** The person installs Claude Code themselves, signs in there themselves, and starts Servid from Claude Code.
2. **The app never has a "Sign in with Claude" step.** The Connect screen only checks that Claude Code is running. Change the first user story wording ("connect their Claude account to this web app") to "start Servid from Claude Code".
3. **Servid never reads, stores or sends Claude credentials or tokens.** No reading of Claude Code's credential files, no token in the app, no token in the state files.
4. **All Claude work is done by the person's own Claude Code program, unmodified.** The local app sends a request to that Claude Code; it does not call Claude's API with the person's plan itself.
5. **One person, one laptop, their own plan.** No shared account, no server that runs many people's videos on one plan.
6. **A hosted Servid (a web app on a server) is a different product.** It needs API keys from Claude Console, billed to the organization, under the Commercial Terms.

### Still open
- **The exact link between the app and Claude Code.** The page does not name the mechanisms. Running the real Claude Code program on the person's laptop is on the allowed side. Building Servid's backend on the Agent SDK with a person's plan sign-in is the doubtful side: the page tells developers to use API keys there. Other websites report that Anthropic's help centre still lets the Agent SDK and `claude -p` draw on plan limits "for now"; I did not read that help page myself, and the wording suggests it can change. Choose the mechanism that runs the real Claude Code program, and treat the rest as not allowed until Anthropic says otherwise.
- **Which terms apply.** The Commercial Terms cover Team and Enterprise plans; the Consumer Terms cover Pro and Max. If SERVIR colleagues use Team seats, the organization is already under the Commercial Terms. If hub colleagues use personal Pro or Max plans, each of them is under the Consumer Terms. Decide which plans Servid supports.
- **Distribution.** If Servid is shared outside SIG and SIG-NAL (for example to SERVIR hubs), it becomes a product offered to others, and the conditions above matter more. Ask Anthropic before that.

## 2. ElevenLabs: is a free plan enough?

Source: ElevenLabs help centre, "Can I publish the content I generate on the platform?" (https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform), and the ElevenLabs pricing page.

- The engine test report was right. The free plan has no commercial licence and may not be used for a commercial purpose.
- Published content from a free plan must credit ElevenLabs: "elevenlabs.io" or "11.ai" in the title, or "Eleven Music" for music.
- All paid plans include a commercial licence. Content made during a paid plan keeps that licence after the plan ends.
- Content made outside a paid plan cannot be used commercially later, even if the person then starts to pay.

### What this means for Servid
- **Require a paid ElevenLabs plan for any video that leaves the organization** (a funder pitch, a public video). The smallest paid plan is enough for the licence.
- **The audio from the engine test stays internal.** It was made on a free plan and cannot become licensed later.
- **At the Voice step, Servid should check the plan** and warn before it makes audio on a free plan.
- Not checked: whether a nonprofit's use counts as "commercial" under ElevenLabs' terms, and whether ElevenLabs has a nonprofit programme. A paid plan avoids the question.

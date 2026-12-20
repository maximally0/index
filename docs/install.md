# Your first five minutes

An **agent** is an AI assistant that can work through several steps and use tools you allow. A **skill** gives it a method for one task. A file named `SKILL.md` holds those instructions in plain text. Some skills bring examples, checklists or small programs along with them.

## 1. Start with a chat

1. [Choose a B2B marketing job](https://paramam.works/index/#start). For a first try, pick Conversion → Fix demo drop-off.
2. Leave the sample numbers in place and select **Copy full prompt**.
3. Paste in a fresh conversation in [ChatGPT](https://chatgpt.com/) or [Claude](https://claude.ai/). Use Ctrl+V on Windows, Command+V on Mac or a long press on mobile.
4. Check that it finds 60 completed bookings out of 140 starts and 32 attendees out of 60 bookings. Replace the sample with your own totals. Use **Ask a follow-up** for the next decision.

![Search audit walkthrough](../art/walkthrough.png)

A chat prompt works in this conversation. An installed skill stays in a project.

## Guided setup for any skill

[Choose an assistant and pack](https://paramam.works/index/#install). If your coding agent can manage files, open **Let my agent install it** and paste the instructions into your project chat. For an individual skill, open its catalogue preview instead.

For the terminal, install [Node.js 20 or newer](https://nodejs.org/en/download). Open your project folder and choose Open in Terminal. Use `npx.cmd` in Windows PowerShell. Approve the npm download after reviewing the source. Then choose your agent and pack, check the destination and type `y`. The installer leaves existing folders untouched.

```sh
npx https://codeload.github.com/maximally0/index/tar.gz/v1.2.0
```

To check one external skill without changing anything, try this. Remove `--dry-run` for installation.

```sh
npx https://codeload.github.com/maximally0/index/tar.gz/v1.2.0 source-5613abbeab3ebd --agent codex --dry-run
```

External skills download from pinned GitHub revisions. The installer checks Git blob hashes and standardises the entry file name and description. It skips hidden files and symlinks. It does not fetch parent plugins or install software dependencies. Review scripts, usage terms and setup requirements before use. Reopen the project after installation.

## Other methods for bundled skills

Already using a coding assistant? Install the complete folder so the assistant can find it next time. Choose **one** method.

**With a file manager** open the [release](https://github.com/maximally0/index/releases/tag/v1.1.0), download Source code (zip) and extract it. Open `skills`, find `first-headline` and copy that whole folder to the destination below **inside the project you want to work in**. Create missing folders. A dot at the beginning of a name is intentional. Show hidden files in Explorer or press Command+Shift+Period in Finder. Reopen your assistant.

**With a command** install [Node.js LTS](https://nodejs.org/en/download) and [Git](https://git-scm.com/downloads) if missing. A terminal is a window for typing commands. Open a new empty project folder. In Windows Explorer right-click inside it and choose Open in Terminal. On Mac right-click the folder in Finder, then Services → New Terminal at Folder. In Cursor choose Terminal → New Terminal. Paste just one command below and press Enter. Approve the skills package only if you trust it. Choose project scope and copy when asked. Review the selected skills before confirming. The first download can take time.

### Claude Code

Place the folder under `.claude/skills/`. In Claude Code type `/first-headline` followed by your brief.

```sh
npx skills add maximally0/index --skill first-headline -a claude-code
```

[Claude Code skills documentation](https://code.claude.com/docs/en/skills)

### Codex

Place the folder under `.agents/skills/`. Start a task in your project and type `$first-headline` followed by your brief. Check the skill picker if available.

```sh
npx skills add maximally0/index --skill first-headline -a codex
```

[Codex skills documentation](https://developers.openai.com/codex/skills/)

### Cursor

Place the folder under `.cursor/skills/`. In Agent chat ask “Use first-headline to write the first screen for my B2B sales tool.” Include the buyer, offer and one fact. [Cursor skills guide](https://cursor.com/docs/context/skills)

```sh
npx skills add maximally0/index --skill first-headline -a cursor
```

### GitHub Copilot

Place the folder under `.github/skills/`. Use a Copilot client with agent skills enabled and ask it to use first-headline on the same brief. [Copilot skills guide](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills)

```sh
npx skills add maximally0/index --skill first-headline -a github-copilot
```

The [skills CLI](https://github.com/vercel-labs/skills) can share a directory across agents. The paths above are for manual copying. Check the path reported by your installer. File format compatibility is separate from tool availability.

## 3. Install a whole workflow

[Pick a pack](packs.md) and run its command in your project. For a specific assistant append `-a codex` or its equivalent.

```sh
npx skills add maximally0/index --skill buyer-words first-headline field-post -a codex
```

For offline or reproducible installs, download a tagged release. With Python 3.11 or newer, run this **inside the extracted Index folder**. Replace the example path with an existing project. Remove `--dry-run` to copy. Mix pack names and individual IDs as needed.

```sh
python tools/install.py beginner test-card --agent codex --project "/path/to/project" --dry-run
```

The offline installer checks folder hashes, refuses overwrites and never runs skill scripts. On Windows try `py` in place of `python`. On macOS try `python3`.

## If you get stuck

| What happened | What to do |
| --- | --- |
| Copy didn’t work | Select the brief and task text and copy them manually. |
| Generic answer | Include one actual customer problem and one verified detail. Ask the assistant to explain its choice. |
| Command not found | Reopen the terminal after installing Node.js and Git. Or use the file manager. |
| Skill missing | Open the same project again. Check for a single folder such as `.agents/skills/first-headline/SKILL.md`. Avoid an extra nested folder. |
| Asked for a key or connector | A key is a private service password. A connector lets an assistant talk to another tool. Skip the integration and try a chat example. Never paste secrets into chat. |
| Need to undo installation | For a manual or offline install, remove only the copied skill folder. For CLI installs, use `npx skills remove` and select the skill and project carefully. |

Review files before installing. Use anonymised examples. Ask for drafts first and approve any publication, spend or account change separately.

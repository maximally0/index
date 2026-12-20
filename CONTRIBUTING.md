# Contribute a field-tested method

A practitioner with one repeatable decision is welcome here. For example, show how you choose which app screenshot to replace when views rise but installs fall. Include one anonymised input and an outcome somebody else can check.

## Without Git

[Suggest a workflow](https://github.com/maximally0/index/issues/new/choose) with the steps below. Remove client names, personal data, credentials and confidential material. State who owns the method and what permission you have to share it.

## Submit a folder

1. Fork the repository. Create `skills/your-skill-id/`. Use lowercase letters, digits and single hyphens, up to 63 characters. Use the [submission template](docs/submission.md).
2. Add `SKILL.md`, `index-meta.json` and a `LICENSE`. For original contributions copy the project MIT license and confirm in your pull request that you grant those rights. Include the author handle in the metadata. Upstream adaptations must keep their actual license, notices, origin, exact revision and a change summary.
3. Include all referenced files. List account requirements, paid services, runtimes and tools. Prefer a useful offline fallback. No credentials, tracking, affiliate promotion, silent installs, automatic outreach or hidden instructions.
4. Run `python tools/build.py` with Python 3.11 or newer. It reads the folders and updates the registry, credits and guides. There is no source crawl. Open a pull request with the generated changes. Include your test input, observed output and a failure case. Leave execution status to reviewers.

## Review checklist

- Can a beginner understand the first action? Does the result have an observable acceptance test?
- Check owner, per-file licensing, derived content and attribution. Verify the permission covers redistribution and edits. Quarantine unclear cases.
- Compare the method with its closest neighbour. Preserve specialisation. Reject cosmetic copies, broad promises without steps and sales pitches.
- Review every command, URL, write, data transfer and external action. Check references, tools and expected costs by hand. Run untrusted code only after review in a disposable environment.
- Confirm category, examples and input/output match. Run `python tools/build.py --check`. Test with an unfamiliar brief. Record evidence before adding the matching folder hash to `catalog/tested.json`.
- Prefer reporting sensitive issues privately via GitHub’s security reporting feature if available. Never include the secret itself in an issue.

## Maintenance

Edit `catalog/packs.txt` to change ordered workflows or `catalog/learn.json` to change challenges. README source lives in `tools/readme.tpl`. The weekly workflow reports changed upstream revisions and stale URLs. It cannot merge changes. Review the upstream diff against the recorded revision, re-check permissions and files, update the folder and revision, then regenerate. Preserve the historical v1 import report.

For a website release, run `python tools/sync_site.py /path/to/paramam-works` and run `python build.py` and `python check.py` in the website checkout. Compare `index.json` byte-for-byte with `static/data/index.json`. Publish the reviewed page and registry together. Website updates are deliberate releases.

Thanks to [the people and projects behind these methods](CREDITS.md).

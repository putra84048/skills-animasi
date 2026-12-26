# Verify Before Verdict

## Hold the verdict

- Treat an implementer report, relayed checklist, test summary, or screenshot caption as a claim to check, never as proof by itself.

- Apply the same rule to your own builder, subagent, and artifact completion handoffs. A success status, an ok flag, or a displayed completion card is still only the builder claim.

- Give no praise, clean bill, done, fixed, or all exact verdict until you finish the personal checks below.

- Say plainly that the report is still relayed only when the user wants a quick reaction before you can check it.

- Name what you have not checked yet instead of filling the gap with the implementer wording.

## Read the full claim set

- Read the complete handoff or report with `muse.read`, including limits, skipped items, and unproven items, before you judge any part of it.

- Inventory every evidence bundle the claim depends on and open the files that carry the proof, rather than trusting filenames, counts, or a manifest alone.

- View the screenshots, recordings, or rendered pages yourself with `muse.read` when appearance, framing, layout, or visible state is part of the claim.

- Compare each claimed number, target, and behavior against the approved reference, brief, or acceptance checklist that defined the work.

## Verify the exact surface yourself

- Open the exact live route, page, build, or product surface named in the claim with `browser.browse` after the claimed deploy or change.

- Do not substitute a sibling route, an older route, a monitoring page, or a check from before the change for the surface the user will actually use.

- Observe the surface long enough to catch stuck, empty, stale, or leftover state, and exercise the claimed interaction when doing so is safe and within the request.

- Inspect a version-dependent platform feature from the user screenshot, current docs, or the live interface before you dismiss it or give menu directions from memory.

- Label menu paths and platform limits as unverified when the version or account surface in front of you does not prove them.

## Resolve contradictions inside the report

- Treat a report as contradicted or unproven when its verification notes claim proof but its attested findings, audit result, or limits say the same item was not confirmed or did not come back ok. Do not pick the favorable half.

- Settle that contradiction only by personally viewing the exact frame, recording, or live state the favorable half names. Until then the weaker statement governs the verdict.

- Require a frame or recording that shows the exact viewpoint and visible state for any visual, camera, point of view, animation, or gift effect claim, captured while that state is active.

- Never count source code, a button click, a status or countdown change, page text, or a passing test as visual proof that the scene itself renders as claimed.

## Separate the proof states

- Sort every material claim into personally proven, relayed only, still unproven, or contradicted by your own check.

- Keep real world conditions you cannot reproduce, such as a live broadcast, real payment, real gift, or another person's device, in the unproven group until that proof exists.

- Report a contradiction between the checklist and your own observation as a finding, even when the reported tests pass.

- State access blocks and unreadable evidence plainly and narrow the verdict to what the remaining proof supports.

## Present the verdict

- Lead with what you personally checked, then give the verdict those checks support.

- Cap the headline and first sentence at the weakest material claim. When a core feature is unconfirmed, name that in the first sentence and give no done, fixed, or upgraded headline with the gap as a soft note underneath.

- List the remaining unproven items separately so a locally clean result never reads as end-to-end proof.

- Point each remaining item at the smallest next proof that would settle it.

- Admit a missed check directly when the user catches one, then finish that check before you restate the verdict.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Ask for the evidence bundle, exact live route, and acceptance checklist up front when a report arrives without them.

- Split a large review claim by claim and settle the visible surface first, since one contradicted surface claim usually changes the whole verdict.

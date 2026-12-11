# SmartSociety — AI Complaint Categorization Model Choice

**Research observation date:** 11 December 2026 (IST)  
**Scope:** Future AI-assisted complaint categorization; this document is not a production approval.  
**Coding setup observed:** Codex, ChatGPT Plus, GPT-5.6, Extra High effort.  
**Change scope:** Documentation only. No API key was generated, no credits were purchased, and no application code was modified.

## Executive decision

For the next **prototype evaluation only**, use OpenRouter's `meta/muse-ember-1.1:free` route with synthetic or approved test complaints. It is currently listed at $0 input/output token pricing, was the fastest observed result in the supplied complaint test, and produced a plausible category/priority result.

This is **not a final production decision**. The supplied test is too small, the Flint model/provider label is not specified, free-model availability and rate limits can change, and the paid Gemini model was not actually tested. Production approval remains open until a labeled evaluation set, privacy/provider review, reliability checks, and cost controls are complete.

## Existing SmartSociety context

The repository is currently a complaint-management MVP. The future product direction already expects AI to be optional and human-reviewed:

- [`docs/product-requirements.md`](docs/product-requirements.md) describes AI complaint categorization as a suggestion with confidence/uncertainty, human override, audit metadata, and a provider/privacy review.
- [`docs/system-architecture.md`](docs/system-architecture.md) describes an asynchronous AI adapter, minimized payloads, stored suggestions, confidence, provider/model metadata, and manual fallback.
- [`docs/development-roadmap.md`](docs/development-roadmap.md) places AI in the human-reviewed assistance phase. AI must not block complaint submission or directly change a final category/status.
- [`docs/database-design.md`](docs/database-design.md) separates human-confirmed complaint fields from AI suggestions and models AI jobs as auditable records.

Current implementation inspection:

- [`server/src/models/Complaint.js`](server/src/models/Complaint.js) currently stores society, title, description, room, creator, status, and timestamps. It does not yet store category, priority, AI suggestion, confidence, provider, or model metadata.
- [`server/src/app.js`](server/src/app.js) creates complaints with `Pending` status and has no AI call.
- [`client/src/App.jsx`](client/src/App.jsx) labels the current UI as a complaint-only demo and states that AI is outside the current task.

Therefore, this file records a future model choice for evaluation; it does not imply that the current schema or UI has been changed.

## Supplied complaint-classification test

These are the observed results supplied by the project team. They are preserved as observations, not treated as a benchmark or a production-quality evaluation.

| Observed run label | Category | Priority | Latency | Tokens recorded | Cost recorded |
| --- | --- | ---: | ---: | ---: | ---: |
| Muse Ember 1.1 | Plumbing | High | 12 seconds | 1,188 | $0 |
| Flint result 1 | Plumbing | Medium | 44.4 seconds | 1,158 | $0 |
| Flint result 2 | Plumbing | High | 18.6 seconds | 636 | $0 |

Notes:

- The two Flint rows are kept under the exact supplied label. The model/provider/route behind “Flint” was not provided, so no identity or capability is inferred.
- The recorded token counts do not include an input/output split. Do not use them to calculate a hypothetical Gemini bill.
- One Muse run and two Flint runs are not enough to estimate accuracy, variance, p50/p95 latency, failure rate, or operational availability.
- Different priority outputs across runs reinforce the need for a labeled test set and human review. The test is evidence for prototype selection, not a final production decision.

## Models and availability checked

| Candidate | Provider/route checked | Availability and capability notes | Point-in-time pricing checked |
| --- | --- | --- | --- |
| Gemini 3.8 Flash | OpenRouter model ID `google/gemini-3.8-flash` | OpenRouter lists it as available; 1M context; released 2 September 2026. Google's model page lists model code `gemini-3.8-flash` and text/image/video/audio/PDF input with text output. | $0.75/M input, $3.75/M output on the OpenRouter page. |
| Muse Ember 1.1 free | OpenRouter model ID `meta/muse-ember-1.1:free` | OpenRouter lists it as available; 1M context; released 8 December 2026; described as an execution model for coding, document processing, and chat. | $0/M input, $0/M output on the OpenRouter free route. |

OpenRouter's model-family pages show that Gemini 3.8 Flash and Muse Ember 1.1 are selectable models, but model lists, providers, routing, and prices are live data and can change. Re-check the exact model ID and provider route before implementation.

## Pricing and benchmark research

### Gemini 3.8 Flash

- OpenRouter currently lists `google/gemini-3.8-flash` at **$0.75 per 1M input tokens** and **$3.75 per 1M output tokens**, with a 1M-token context window.
- Artificial Analysis currently reports **31** for Gemini 3.8 Flash at **High** effort on its Intelligence Index. It also lists 30 at Medium and 22 at Low. The project team's observed value of 31 is consistent with the High-effort result.
- This is a general composite benchmark, not a SmartSociety complaint-classification accuracy score. It should not be converted directly into category or priority accuracy.

### Muse Ember 1.1

- OpenRouter currently lists the `:free` route at **$0/M input and $0/M output**.
- Meta's official release post says Muse Ember 1.1 is free through 15 December 2026 and then describes direct Meta API pricing of $0.07/M input and $0.35/M output. That direct Meta pricing is not automatically the same as the OpenRouter `:free` route; verify the OpenRouter page at the time of use.
- Initial team observation on 11 December 2026: **the Muse Ember benchmark was not available** during the team's comparison.
- During this documentation verification pass, the current Artificial Analysis page and Meta's official post list **41** for Muse Ember 1.1 at Max effort on Artificial Analysis Intelligence Index v5.0.2. This appears to be a timing/source-availability discrepancy, so the original observation is retained rather than rewritten. The 41 score is an external benchmark result, not a complaint test result.
- Benchmark pages can update after release. Record the benchmark version, effort, URL, and lookup date whenever this comparison is refreshed.

### Benchmark interpretation

Artificial Analysis is useful for broad model comparison, but complaint categorization needs its own evaluation. The relevant product measures are category accuracy/F1, priority agreement, abstention or uncertainty quality, invalid structured-output rate, latency, provider failures, human correction rate, and cost per complaint.

## Coding subscription vs. production API billing

These are separate budgets and separate operational decisions.

| Area | Coding/development setup | Production complaint API |
| --- | --- | --- |
| What it pays for | Codex use through a ChatGPT plan for repository work, testing, and development assistance. | Application requests sent through an API provider such as OpenRouter. |
| Observed setup | Codex + ChatGPT Plus + GPT-5.6 + Extra High effort. | No production API configured in this task. |
| Subscription pricing | OpenAI Help lists ChatGPT Plus at **$20/month**, billed monthly. | Not covered by ChatGPT Plus. API usage is billed independently. |
| Usage accounting | OpenAI documents shared ChatGPT/Work/Codex allowances. Plus usage can use 5-hour and weekly windows; exact allowance depends on account, model, task, and settings. The team observed 5-hour and weekly limits. | Token-metered model pricing, plus provider/platform rules. For OpenRouter Standard, the pricing page currently lists a 5.5% platform fee on credit purchases; model token prices remain model-specific. |
| Reset/limit details | Check ChatGPT/Codex **Settings → Usage** for remaining allowance and reset times. A 5-hour window and a weekly window can apply simultaneously; the same usage can count against both. | OpenRouter's free `:free` variants are currently documented as capped at 20 requests/minute and 50 requests/day. The page says the cap can rise to 1,000/day after buying at least $10 of credits; no credits were purchased for this research. Exact daily reset timestamp/time zone was not assumed. |
| Production suitability | A coding subscription does not provide an application API quota or production SLA. | Must be evaluated for privacy, data processing, provider reliability, rate limits, spend caps, logging, fallback, and model/version changes. |

For a paid Gemini request, the model-token formula is:

```text
cost = (input_tokens / 1,000,000 × 0.75)
     + (output_tokens / 1,000,000 × 3.75)
```

The exact cost of the supplied complaint test cannot be derived because only a combined token count was recorded and the paid Gemini response was never run. No API key was generated and no credits were purchased.

## Prototype recommendation

### Recommended prototype candidate

Use **Muse Ember 1.1 through `meta/muse-ember-1.1:free` on OpenRouter**, initially with synthetic or explicitly approved complaint data.

Reasons:

1. The supplied Muse run classified the sample as Plumbing / High in 12 seconds at a recorded $0 cost.
2. The OpenRouter route is currently listed at $0 input/output token pricing, which permits broader early experimentation without committing to paid API spend.
3. The route is listed as available with a 1M context window, more than sufficient for a single complaint plus controlled instructions.
4. The current external benchmark evidence is at least discoverable now, but it must be treated as supporting context—not a substitute for SmartSociety's own labeled test.

### Required prototype guardrails

- Keep the feature behind a flag and asynchronous job boundary.
- Send only the minimum complaint fields needed for classification; do not send unrelated resident/payment/visitor data.
- Require a strict structured response such as category, priority suggestion, confidence/uncertainty, and a short reason; reject malformed output.
- Store the original complaint unchanged and label the AI result as a suggestion.
- Require caretaker/admin review before a category or priority becomes final.
- Log model ID, provider/route, timestamp, latency, token counts split by input/output, cost, response validation result, and human correction.
- Add timeout, retry, rate-limit, provider-failure, and manual-entry fallback behavior.
- Start with a labeled evaluation set that covers plumbing, electrical, lift, security, cleanliness, noise, common-area, and ambiguous complaints. Do not assume these are the final society categories; confirm them with the product owner.

## What is still unknown / not approved

- Paid Gemini 3.8 Flash has **not** been tested with an actual SmartSociety complaint. Its price and benchmark are known, but response quality, latency, structured-output reliability, and cost on this workload are not.
- The Flint model/provider/route is unspecified, so Flint results cannot be used as a named-model comparison.
- The supplied test does not establish accuracy, consistency, or safety.
- The final complaint category set, priority policy, confidence threshold, fallback wording, and human-review SLA are not defined in this document.
- Provider data handling, retention, residency, deletion, and contractual/privacy approval are still required before production.
- OpenRouter free-model rate limits, provider routing, pricing, and availability may change. A free prototype route is not a production availability guarantee.

## Sources checked on 11 December 2026

### Project sources

- [SmartSociety product requirements](docs/product-requirements.md)
- [SmartSociety system architecture](docs/system-architecture.md)
- [SmartSociety development roadmap](docs/development-roadmap.md)
- [SmartSociety database design](docs/database-design.md)

### Official subscription and coding-usage sources

- [What is ChatGPT Plus? — OpenAI Help](https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus)
- [ChatGPT Work and Codex — OpenAI Help](https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex)
- [Understanding ChatGPT and Codex usage limits — OpenAI Help](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-usage-limits)
- [How resets work in Codex — OpenAI Help](https://help.openai.com/en/articles/20001498-how-resets-work-in-codex)
- [Paid weekly Work and Codex rate-limit resets — OpenAI Help](https://help.openai.com/en/articles/20001507-paid-weekly-work-and-codex-rate-limit-resets)

### Official model, pricing, and availability sources

- [Gemini 3.8 Flash model documentation — Google AI Studio](https://aistudio.google.com/docs/models/gemini-3.8-flash)
- [Gemini Developer API pricing — Google AI for Developers](https://ai.google.dev/gemini-api/docs/pricing)
- [Gemini 3.8 Flash on OpenRouter](https://openrouter.ai/google/gemini-3.8-flash)
- [Google Gemini Flash model versions on OpenRouter](https://openrouter.ai/google/gemini-flash)
- [Muse Ember 1.1 (free) on OpenRouter](https://openrouter.ai/meta/muse-ember-1.1:free)
- [Meta models on OpenRouter](https://openrouter.ai/meta/)
- [OpenRouter pricing, platform fees, and rate limits](https://openrouter.ai/pricing)
- [OpenRouter free-model collection and limits](https://openrouter.ai/collections/free-models/)
- [Muse Ember 1.1 official release — Meta AI Research](https://research.meta.ai/blog/muse-ember-1-1)

### Benchmark sources

- [Gemini 3.8 Flash — Artificial Analysis](https://artificialanalysis.ai/models/gemini-3-8-flash)
- [Muse Ember 1.1 — Artificial Analysis](https://artificialanalysis.ai/models/muse-ember-1-1)

## Recheck before production

Before any production model approval, refresh the exact model pages and run a repeatable comparison with the same prompt, same category taxonomy, same output schema, and a held-out labeled complaint set. Record the lookup date, model IDs, provider route, effort setting, prices, limits, privacy terms, and p50/p95 latency. Until then, the documented choice is **Muse Ember 1.1 free for prototype evaluation only; production model undecided**.

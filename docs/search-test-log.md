## QUERY 1 (meaning-only): "What do you charge to fix a coat?"

**Top result + score:** 0.711, product-faq.txt chunk 21: "Our standard repair pricing is straightforward: boot resole $55, jacket zipper replacement $35, tent seam repair $25, and general repairs starting from $20 depending on the work involved."

**Verdict (pass/fail):** PASS

**Why, and which words did NOT overlap:** The top chunk answers the question directly with the repair prices. The answering sentence shares no content words with my question: I said "charge," "fix," and "coat," and the passage says "pricing," "repair," and "jacket." "Charge" and "coat" appear nowhere in the chunk. "Fix" does appear elsewhere in the chunk, but not in the sentence that answers. The match came from meaning, not shared words. To be honest about the hit rate, this was 1 of 5 meaning-only questions I tested where the target passage came back at #1. In the other four, a nearby chunk on a related topic outranked it, for example the severe-weather closing section beating the posted store hours.

## QUERY 2 (straightforward): "how many days do I have to return something?"

**Top result + score:** 0.801, returns-shipping-policy.txt chunk 3: "Refund window: 30 days. A return for a refund to your original payment method must happen within 30 days of receiving your item. Exchange and store-credit window: 45 days."

**Verdict:** PASS

**Why:** The top chunk states the answer directly and spells out the difference: 30 days to get your money back, 45 days for an exchange or store credit, and items must be unused with original tags and packaging. The next two results, from the operations manual (0.789) and the FAQ (0.773), give the same windows, so three separate documents agree.

## QUERY 3 (harder / edge): "my wife is having a baby, can I take time off?"

**Top result + score:** 0.651, employee-handbook.txt chunk 14: "Unplanned days happen. Life isn't always two weeks out. For genuine emergencies or last-minute needs, contact your manager as early as you can and we'll work with you — the two-weeks rule is for planned time, not a wall against real life."

**Verdict:** FAIL

**Why it passed or failed:** The top chunk is practical advice about general PTO (planning around busy season, the two-week notice rule, accrual for part-time workers) and never mentions parental leave. It ends right at the "8. Sick Leave & Leaves of Absence" heading, so the real answer starts in the next chunks. "Parental leave. Talk to Greta or your manager as early as you reasonably can if you're expecting to add to your family" is in chunk 16, ranked second at 0.643, just 0.008 behind. "Time off" matched the PTO chunk's wording slightly better than "baby" matched "add to your family," so a broad neighboring chunk beat the specific one. This matches the 4 meaning-only misses above. My diagnosis is that 300-word chunks mix several topics, so their embeddings blur together and scores within one section land a few hundredths apart. Smaller chunks split at headings, a larger embedding model, or a reranking step would likely fix it. I'm logging this as a finding rather than rewording the question until it passes.

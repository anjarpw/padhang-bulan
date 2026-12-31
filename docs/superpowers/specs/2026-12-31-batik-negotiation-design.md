# Bargaining over batik with Ajeng

**Why:** buying batik should feel like a small game against a person with a mood of her own.

- **Two personas:** *friend* and *seller*. The rules switch between them, not the model. Wanting, pricing or bidding on
  batik brings out the seller; a deal, a refusal or another subject brings back the friend.
- **State:** requested and available quantity, baseline price (what one is worth), opening price for one, asking price
  now, best bid, patience.
- **Validator:** `judge` takes an offer (total price and quantity) and gives the total profit, or the loss when it is
  below baseline. The seller's tool and the guardrail before it both use it.
  - More than she has: the guardrail stops the call.
  - Below baseline (a loss), or a profit below the minimum: no sale.
- **Bargaining:** opens at 200% of baseline and never goes below baseline + 20%. She comes halfway down, only for a bid
  above his best one. A bid at a loss, or one no higher than before, costs patience.
- **No patience left:** she stops selling batik until three messages about something else have passed. (The game's clock
  does not run yet, so it can't be "until tomorrow".)
- After a sale the next one starts afresh.
- The code reads the bid, in digits or in words, and runs it through the guardrail and the tool. The local model read
  "seratus tiga puluh" as 150, so it is not asked to.
- The model is never told the baseline, the minimum or the profit: any of them gives her lowest price away.

**Approaches:** rules switch and set prices, the model only speaks (picked, small models are unreliable at both); the
model switches with `switch_persona`; one persona with a longer prompt.

## Starting, concluding and ending a talk

- A talk starts when Bagus walks into someone and then presses the button (or Enter). Being near is not enough. He stands
  still until it ends.
- `showOptions()` concludes what was agreed in the conversation: "Beli batik 1 helai 120 kepeng" or "Tidak jadi", with the
  consequence of each (give, take, exchange, or nothing). It never leads the talk, so it is empty before both have agreed.
- `/bye` closes at once. Clear goodbyes run the tool `bye()` directly, and the model judges unclear ones with it.

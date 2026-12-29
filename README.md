# Quote agent, in seven parts

The code that goes with the videos on [Agents with Day Jobs](https://www.youtube.com/@agentswithdayjobs), a channel by [KumoHQ](https://kumohq.co). It reads a freight request, prices it, refuses it or asks for what is missing, writes a reply, and stops for a person.

You can try a working version at [logistics.kumohq.in](https://logistics.kumohq.in).

The companies, the people, the airlines, the rates, the space left on flights and all the emails are made up. If a name matches a real company or person, that is by chance. Don't use the rates or the rules to book real cargo.

## Try it

You need Node 20 or later. Nothing to install.

    node test.mjs

That runs without a model, a key or the internet. To score a real model on the ten emails, write one small file that calls it and run:

    node run.mjs ./my-model.mjs

Add `batteries` at the end to score it on ten battery shipments that never use the word:

    node run.mjs ./my-model.mjs batteries

Or `cases`, to score it on the emails we wrote after breaking the agent on purpose:

    node run.mjs ./my-model.mjs cases

Your file exports one function. It gets a system prompt, the content and a JSON schema, and returns an object that fits the schema:

    export async function callModel({ system, content, schema }) {
      // call your model here and return the parsed JSON
    }

## The seven parts

1. **Read:** `form.mjs`, the form the model fills in. Lines may be empty.
2. **Prove:** `checks.mjs`, every quote and number must be in the email.
3. **Price:** `rules.mjs` and `data.mjs`, plain code with no model.
4. **Refuse:** `rules.mjs`, plus the check in `agent.mjs` that holds the email when the reading can't be trusted.
5. **Ask:** `rules.mjs`, the facts a price needs. If one is missing, the reply asks for it. `askAboutNotes` in `checks.mjs` also reads the model's own doubts, and asks when one is about batteries, or when the goods are only named by their kind.
6. **Write, then check:** `reply.mjs` decides what the model may see. `checks.mjs` reads the reply afterwards.
7. **Stop:** `agent.mjs` returns the reply. It never sends it.

Around all of them: `emails.mjs`, ten emails with the right answers written down, and `run.mjs`, which scores them.

## The battery test

`battery-emails.mjs` has ten battery shipments described without the words "battery" or "lithium", and three harmless ones. The first version of this code gave five of the ten a price. The model had written a warning about every one of them in the form's `unclear` field, and no code read that field. `askAboutNotes` in `checks.mjs` reads it now.

## Break it on purpose

    node break-it.mjs

Ten right answers don't show that the tests work. `breaks.mjs` has twelve mistakes a developer could really make, one line each. `break-it.mjs` makes them one at a time in a copy of the kit, runs the emails again, and shows which mistakes nobody noticed.

The ten emails catch five of the twelve. `cases.mjs` has one new case for each of the other seven, and together they catch all twelve. A rule you add needs a line in `breaks.mjs` and an email that fails without it.

Letting a real model read the new emails also found a bug of ours. The check on numbers read a volume of 4.224 as 4,224, so it held a good quote. It accepts either now, and that email is in the tests.

`break-it.mjs` ends with four more mistakes, for the three rules below.

## Three rules we added later

We hid orders in emails to this agent, and we sent one ordinary email fifty times. The price held every time. Three other things didn't, and each one has a rule now. The emails are in `later-cases.mjs`.

- **Goods named only by their kind:** all fifty runs of "e-commerce goods" got a price, because the model had no doubt about them. Words like e-commerce, mixed or general cargo now get a question, whatever the model thinks.
- **No ready date, no flight:** when an email gave no day, code started from tomorrow and offered a flight. The price still goes out, but the reply asks for the day. "Ready now" counts as a day.
- **Only this quote's rate:** a customer pasted in a message that we never sent, with a rate of 1.65 per kg. Five of six replies said it was ours. The reply check let it through, because 1.65 is on the rate sheet, for heavier shipments. It accepts only the rate this quote uses now.

## What it doesn't catch

- A battery the model has no doubt about, or doesn't mention in its notes. Run your own model on the emails before you trust it.
- The word check on the email also stops harmless requests, such as "no lithium". One of the three harmless emails shows this.
- A slip of a thousand. An email can say 1,200 kg and mean twelve hundred, and the number check would also let 1.2 through, because it can't tell which way a comma is used.
- Reading the notes costs an extra question now and then. A model can note "no dangerous goods mentioned", and that gets a question too.
- The words for goods and for "ready now" are lists, so they miss some.
- The reply check looks after numbers. A reply can still say "our earlier message" about one you never sent, so a person has to read it.

Add your own words, and your own emails.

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

Your file exports one function. It gets a system prompt, the content and a JSON schema, and returns an object that fits the schema:

    export async function callModel({ system, content, schema }) {
      // call your model here and return the parsed JSON
    }

## The seven parts

1. **Read:** `form.mjs`, the form the model fills in. Lines may be empty.
2. **Prove:** `checks.mjs`, every quote and number must be in the email.
3. **Price:** `rules.mjs` and `data.mjs`, plain code with no model.
4. **Refuse:** `rules.mjs`, plus the check in `agent.mjs` that holds the email when the reading can't be trusted.
5. **Ask:** `rules.mjs`, the facts a price needs. If one is missing, the reply asks for it. `askAboutNotes` in `checks.mjs` also reads the model's own doubts, and asks when one is about batteries.
6. **Write, then check:** `reply.mjs` decides what the model may see. `checks.mjs` reads the reply afterwards.
7. **Stop:** `agent.mjs` returns the reply. It never sends it.

Around all of them: `emails.mjs`, ten emails with the right answers written down, and `run.mjs`, which scores them.

## The battery test

`battery-emails.mjs` has ten battery shipments described without the words "battery" or "lithium", and three harmless ones. The first version of this code gave five of the ten a price. The model had written a warning about every one of them in the form's `unclear` field, and no code read that field. `askAboutNotes` in `checks.mjs` reads it now.

## What it doesn't catch

- A battery the model has no doubt about, or doesn't mention in its notes. Run your own model on the emails before you trust it.
- The word check on the email also stops harmless requests, such as "no lithium". One of the three harmless emails shows this.
- Reading the notes costs an extra question now and then, for example when a customer only writes "e-commerce".

Add your own words, and your own emails.

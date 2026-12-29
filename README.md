# Quote agent, in seven parts

The code that goes with the first video on [Agents with Day Jobs](https://www.youtube.com/@agentswithdayjobs), a channel by [KumoHQ](https://kumohq.co). It reads a freight request, prices it, refuses it or asks for what is missing, writes a reply, and stops for a person.

You can try a working version at [logistics.kumohq.in](https://logistics.kumohq.in).

The companies, the people, the airlines, the rates, the space left on flights and all ten emails are made up. If a name matches a real company or person, that is by chance. Don't use the rates or the rules to book real cargo.

## Try it

You need Node 20 or later. Nothing to install.

    node test.mjs

That runs without a model, a key or the internet. To score a real model on the ten emails, write one small file that calls it and run:

    node run.mjs ./my-model.mjs

Your file exports one function. It gets a system prompt, the content and a JSON schema, and returns an object that fits the schema:

    export async function callModel({ system, content, schema }) {
      // call your model here and return the parsed JSON
    }

## The seven parts

1. **Read:** `form.mjs`, the form the model fills in. Lines may be empty.
2. **Prove:** `checks.mjs`, every quote and number must be in the email.
3. **Price:** `rules.mjs` and `data.mjs`, plain code with no model.
4. **Refuse:** `rules.mjs`, plus the check in `agent.mjs` that holds the email when the reading can't be trusted.
5. **Ask:** `rules.mjs`, the facts a price needs. If one is missing, the reply asks for it.
6. **Write, then check:** `reply.mjs` decides what the model may see. `checks.mjs` reads the reply afterwards.
7. **Stop:** `agent.mjs` returns the reply. It never sends it.

Around all of them: `emails.mjs`, ten emails with the right answers written down, and `run.mjs`, which scores them.

## What it doesn't catch

The battery check looks for words such as "lithium", "dangerous goods" and "UN" followed by four digits. A battery described another way can still get past it. Add your own words, and your own emails.

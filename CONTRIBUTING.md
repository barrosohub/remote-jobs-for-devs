# Contributing

**Contributions are made through issues only. Pull requests from contributors are closed.**

[Open an issue](https://github.com/barrosohub/remote-jobs-for-devs/issues/new/choose) to suggest a platform, correct a fact, report a problem with the site, or propose an idea. The maintainer checks it and makes the change.

**Your GitHub account must be more than one year old, without exceptions.** Issues from newer accounts are closed automatically, whatever they are about.

## Which platforms qualify

A platform qualifies when it:

- gathers openings or projects from more than one company;
- has openings for developers;
- is online and in use;
- has a domain registered more than one year ago, without exceptions;
- publishes a privacy policy and a way to contact it;
- shows its terms, if it asks for an account or a payment.

Platforms that only serve one country or region are welcome.

Money never affects whether a platform is listed, where it appears, or how it is described.

Being on the list is not a guarantee. Never pay an employer to apply for a job, and check a platform yourself before you give it your resume or your money.

## Spam policy

This list is an independent choice made for developers. It is not an advertising channel.

**Do not suggest a platform that you own, work for, represent, or promote, or that gives you anything in return.** These are not accepted either:

- the same platform posted across several repositories;
- submissions sent by bots or AI agents;
- link building, SEO, and affiliate campaigns;
- shortened, tracking, or referral links;
- asking again after a decision.

| Submission                                                            | What happens                            |
| --------------------------------------------------------------------- | --------------------------------------- |
| From a GitHub account of one year or less                             | Closed without a review                 |
| Outside the forms, incomplete, or with a domain of one year or less   | Closed without a review                 |
| A platform that is on the list or was already suggested               | Closed as a duplicate                   |
| A second suggestion from the same person within 30 days               | Closed without a review                 |
| A promotion campaign, or anything from an account that sent spam here | Closed as spam, and locked              |
| A false declaration, or an attempt to get around a block              | Account blocked, and reported to GitHub |

A workflow applies these rules when an issue is opened, edited, or reopened. For a suggestion, it also looks at what the account posted in public repositories in the last 90 days.

A suggestion guarantees neither a place on the list nor an answer. The maintainer writes every description.

## For maintainers

### Moderate the issues

[`issues.yml`](.github/workflows/issues.yml) runs [`check-issue.ts`](scripts/check-issue.ts), and the limits are in [`issue-rules.ts`](scripts/issue-rules.ts). It never blocks an account.

Issue labels fall into four groups. A maintainer makes the final decision.

| Group       | Labels                                                                            | Who adds it  |
| ----------- | --------------------------------------------------------------------------------- | ------------ |
| `type:`     | `platform`, `correction`, `site`, `links`                                         | The workflow |
| `closed:`   | `spam`, `duplicate`, `incomplete`, `new account`, `new domain`, `too soon`, `bot` | The workflow |
| `check:`    | `author`, `domain`                                                                | The workflow |
| `decision:` | `accepted`, `refused`                                                             | A person     |

- `check: author` means an account that posted the platform elsewhere, or that GitHub does not let anyone search. `check: domain` means the registry did not give a date. Look it up before you add the platform.
- Add a `decision:` label when you close an issue that you reviewed. A refused platform is then closed as a duplicate if anyone sends it again.
- A recheck replaces obsolete workflow labels and leaves other labels alone. A `decision:` label prevents automatic changes. GitHub Actions reports and trusted contributors are exempt.
- A campaign can grow after submission. Before adding a platform, run **Issues** with its number. The preview is on by default and makes no changes. Turn it off only to apply the result. Automatic checks skip issues through #41, which predate the policy.
- The spam rule triggers when the author mentions the platform in at least three other repositories in 90 days or opens at least 100 issues and pull requests in other people’s repositories in a week. Check context before blocking anyone. The workflow cannot verify employment, the age of each opening or whether all three companies are distinct.
- To overrule the workflow, unlock the issue if needed, remove the `closed:` label, and reopen it.
- On pushes to `main` that change the rules or workflow, [the label sync](scripts/sync-issue-labels.ts) creates missing labels. It preserves existing colors and descriptions.
- To block or report an account, open its GitHub profile and choose **Block or report**.

### Exceptions to the rules

- **VanHack** stays on the list although its [terms](https://vanhack.com/terms-of-use) cover only the Academy subscription, not the rest of the platform. Checked on 2026-12-25.

### Add or change a platform

Each platform is one file in `data/platforms`, named after it, such as `gun-io.json`. Copy one that is similar and change it.

Its icon is `data/icons/<same name>.webp`: the favicon the platform publishes, 96 by 96 pixels, on a solid background so it works in both themes. Never enlarge a small favicon: start from an image of at least 96 pixels, such as the platform's logo file or its GitHub picture. Convert SVG files, never commit them, because an SVG can carry scripts. Without an icon the site shows the initials.

| Field             | What goes in it                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `name`            | The name the platform uses for itself                                                                                                 |
| `url`             | Where a developer starts: the page with remote or developer jobs, or the sign-up page. No tracking parameters                         |
| `type`            | `job-board`, `talent-marketplace` (one profile, then you are matched), or `recruiting`                                                |
| `openTo`          | Who can apply, by where they live. See below                                                                                          |
| `focus`           | `dev` when every opening is for developers, `tech` for technology in general, `general` for all fields                                |
| `candidateCost`   | What a candidate pays: `free`, `partial` when some features or jobs cost money, `paid` when searching or applying does, `unconfirmed` |
| `languages`       | The languages of the platform: `en`, `pt`, `es`                                                                                       |
| `description`     | One factual sentence, up to 90 characters, in English and Portuguese                                                                  |
| `verifiedAt`      | The day you checked all of this, such as `2026-12-25`                                                                                 |
| `manualLinkCheck` | Optional. `true` when the site refuses automated requests                                                                             |

#### Who can apply

`openTo.scope` is the most important answer on the site:

- `worldwide`: the platform itself takes people from any country;
- `varies`: each opening sets its own location rule;
- `regions`: the whole platform serves only the places listed in `areas`, such as `["latin-america"]` or `["GB"]`;
- `unconfirmed`: you found no page that shows it. This is a good answer. A guess is not.

Every answer except `unconfirmed` needs a `sourceUrl` and `evidence`. Evidence is a `quote` copied word for word, with its `lang`, or a `note` in English and Portuguese that describes what the page shows.

### Check the change

```sh
pnpm install
pnpm data:readme
pnpm dev
```

`pnpm data:readme` validates the files, says which field is wrong, and updates the table in the README, which goes in the same commit. `pnpm run ci` runs every check that CI runs.

### Change the site

The code follows [Stack Blueprint](https://github.com/barrosohub/stack-blueprint), and [DESIGN.md](DESIGN.md) describes the interface. Interface text lives in `src/i18n`, in English, Portuguese, and Spanish.

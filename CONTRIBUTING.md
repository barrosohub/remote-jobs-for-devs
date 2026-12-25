# Contributing

**Contributions are made through issues only. Pull requests from contributors are closed.**

[Open an issue](https://github.com/barrosohub/remote-jobs-for-devs/issues/new/choose) to suggest a platform, correct a fact, report a problem with the site, or propose an idea. The maintainer checks it and makes the change.

## Which platforms qualify

A platform qualifies when it:

- gathers openings or projects from more than one company;
- has openings for developers;
- is online and in use;
- publishes a privacy policy and a way to contact it;
- shows its terms, if it asks for an account or a payment.

Platforms that only serve one country or region are welcome. If you work for the platform, say so in the issue.

Money never affects whether a platform is listed, where it appears, or how it is described.

Being on the list is not a guarantee. Never pay an employer to apply for a job, and check a platform yourself before you give it your resume or your money.

## For maintainers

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

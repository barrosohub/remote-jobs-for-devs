# Contributing

The simplest way to help is to [open an issue](https://github.com/barrosohub/remote-jobs-for-devs/issues/new/choose) with a platform to add or a fact to correct. To do it yourself, send a pull request.

## Which platforms qualify

A platform qualifies when it:

- gathers openings or projects from more than one company;
- has openings for developers;
- is online and in use.

Platforms that only serve one country or region are welcome. If you work for the platform, say so in the pull request.

## Add or change a platform

Each platform is one file in `data/platforms`, named after it, such as `gun-io.json`. Copy one that is similar and change it.

| Field             | What goes in it                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `name`            | The name the platform uses for itself                                                                                                 |
| `url`             | Where a developer starts: the page with remote or developer jobs, or the sign-up page. No tracking parameters                         |
| `type`            | `job-board`, `talent-marketplace` (one profile, then you are matched), or `recruiting`                                                |
| `openTo`          | Who can apply, by where they live. See below                                                                                          |
| `focus`           | `dev` when every opening is for developers, `tech` for technology in general, `general` for all fields                                |
| `candidateCost`   | What a candidate pays: `free`, `partial` when some features or jobs cost money, `paid` when searching or applying does, `unconfirmed` |
| `languages`       | The languages of the platform: `en`, `pt`, `es`                                                                                       |
| `description`     | One factual sentence, up to 90 characters, in English and Portuguese. If you only know one, repeat it and we translate it             |
| `verifiedAt`      | The day you checked all of this, such as `2026-12-25`                                                                                 |
| `manualLinkCheck` | Optional. `true` when the site refuses automated requests                                                                             |

### Who can apply

`openTo.scope` is the most important answer on the site:

- `worldwide`: the platform itself takes people from any country;
- `varies`: each opening sets its own location rule;
- `regions`: the whole platform serves only the places listed in `areas`, such as `["latin-america"]` or `["GB"]`;
- `unconfirmed`: you found no page that shows it. This is a good answer. A guess is not.

Every answer except `unconfirmed` needs a `sourceUrl` and `evidence`. Evidence is a `quote` copied word for word, with its `lang`, or a `note` in English and Portuguese that describes what the page shows.

## Check your change

```sh
pnpm install
pnpm data:readme
pnpm dev
```

`pnpm data:readme` validates the files, says which field is wrong, and updates the table in the README, which goes in the same pull request. `pnpm run ci` runs everything the pull request has to pass.

## Change the site

The code follows [Stack Blueprint](https://github.com/barrosohub/stack-blueprint), and [DESIGN.md](DESIGN.md) describes the interface. Interface text lives in `src/i18n`, in English, Portuguese, and Spanish.

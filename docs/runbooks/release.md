# Release

The version, `CHANGELOG.md`, the tag and the GitHub Release come from the titles of the commits on `main` (`.github/workflows/release.yml`, with release-please). Nobody edits them by hand.

| Title of the commit                     | Next version |
| --------------------------------------- | ------------ |
| `fix: ...`, `perf: ...`                 | 2.0.**1**    |
| `feat: ...`                             | 2.**1**.0    |
| `feat!: ...`, or any type with `!`      | **3**.0.0    |
| only `docs`, `test`, `ci`, `chore`, ... | no release   |

## Make a release

1. `Checks` is green on `main`. `Release` opens the pull request `chore(main): release x.y.z`, or updates it at each merge.
2. Read its notes. To correct one, edit the title of the change in the description of its own merged pull request (`BEGIN_COMMIT_OVERRIDE`, see the documentation of release-please), then run `Release` again.
3. The checks of this pull request wait: GitHub starts none by itself on what the token of Actions opens. Press _Approve workflows to run_ on the pull request.
4. When they are green, merge it, squashed. `Checks` runs again on `main`, then the tag `vx.y.z` and the GitHub Release appear.

A release does not publish the site, and publishing does not need a release ([deploy.md](deploy.md)).

## The first one: 2.0.0

The former Hugo site was the first version. It never had a tag. `initial-version` in `release-please-config.json` gives 2.0.0 to the first release, and `bootstrap-sha` keeps the commits of the former site out of its notes. Both are ignored afterwards.

**Leave its pull request open until the new site is live**, then merge it.

## What it needs in the settings

- _Settings > Actions > General > Workflow permissions_: **Allow GitHub Actions to create and approve pull requests**. Without it, `Release` and `Stars` fail with "GitHub Actions is not permitted to create or approve pull requests".
- _Settings > General > Pull Requests_: squash only, with the title of the pull request as the title of the commit. The title carries the `!` and the type.

## When it does not work

| You see                                     | Do                                                                                                  |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| No pull request, `Release` is green         | Read its notice. Either `Checks` is not green on the newest commit, or no commit asks for a release |
| The pull request is merged, there is no tag | Look at `Checks` on `main`. When it is green, run _Release_ by hand                                 |
| "untagged, merged release PRs outstanding"  | The merged pull request still has the label `autorelease: pending`: run _Release_ by hand           |
| A wrong version                             | Add `Release-As: x.y.z` at the end of the message of a commit on `main`                             |

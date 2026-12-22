# PR rules

Read this before creating any pull request in this repo.

- Always open the PR against `main`; deploys build from `main`. Never stack a PR on another feature branch: a PR merged into one never reaches `main` on its own. If the work needs an unmerged branch, include its commits and target `main`.
- Keep it professional and brief: one-liners and bullet points, no long paragraphs.
- Testing: one line is enough, no detailed test lists.
- Assign the PR to Deep Mangroliya (GitHub: `DeepMangroliya`).
- Create GitHub issues for the work and close them from the PR (`Closes #n`).
- Label the PR appropriately.
- No tool branding anywhere: not in the title, body or commit messages (no co-author trailers for tools, no "Generated with" footers).
- Commit as Deep Mangroliya <mangroliyadeep@gmail.com>.
- CI must be green before merging: the site build, the API's five gates and the Docker image build all run on every PR.
- If a rule is unclear, ask before creating the PR.

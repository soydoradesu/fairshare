#!/usr/bin/env bash
# Hanya untuk publikasi pertama dari workspace lokal yang dibatasi sandbox.
set -euo pipefail
cd "$(dirname "$0")/.."
test -d .history.git
if [[ ! -e .git && ! -L .git ]]; then
  (set -C; printf 'gitdir: .history.git\n' >.git)
fi
[[ "$(git rev-parse --absolute-git-dir)" == "$PWD/.history.git" ]]
[[ "$(git branch --show-current)" == main && -z "$(git status --porcelain)" ]]
gh auth status --hostname github.com >/dev/null 2>&1 || { echo 'Periksa gh auth login'; exit 1; }
owner=$(gh api user --jq .login)
if ! git remote get-url origin >/dev/null 2>&1; then
  name=fairshare
  if gh repo view "$owner/$name" >/dev/null 2>&1; then name=fairshare-aws-academy; fi
  gh repo create "$owner/$name" --private
  git remote add origin "https://github.com/$owner/$name.git"
  git config --local fairshare.created "$owner/$name"
fi
repo=$(git config --local --get fairshare.created)
[[ "$repo" == "$owner"/fairshare* && "$(git remote get-url --push origin)" == "https://github.com/$repo.git" ]]
[[ "$(gh repo view "$repo" --json visibility --jq .visibility)" == PRIVATE ]]
previous=$(git -c credential.helper= -c 'credential.helper=!gh auth git-credential' ls-remote origin refs/heads/main | cut -f1)
range=main
if [[ -n "$previous" ]]; then
  git merge-base --is-ancestor "$previous" main
  range="$previous..main"
fi
for commit in $(git rev-list --reverse "$range"); do
  git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin "$commit:refs/heads/main"
done
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' fetch origin main
git branch -u origin/main main
test "$(git rev-parse main)" = "$(git rev-parse origin/main)"
gh repo view "$repo" --json url --jq .url

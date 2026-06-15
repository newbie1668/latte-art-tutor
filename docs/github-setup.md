# GitHub Setup And Portability

Use the preferred setup in any normal terminal or agentic CLI. The external metadata and bundle sections are only for recovering the snapshot from this Codex sandbox, where writing a normal `.git` directory was blocked.

The project itself is CLI-agnostic:

```bash
npm run serve
npm run verify
```

## Preferred Setup

From a normal checkout:

```bash
gh auth login -h github.com
git init -b main
git add .
git commit -m "feat: build latte art tutor v1"
gh repo create newbie1668/latte-art-tutor --private --source . --remote origin --push
```

## External Git Metadata Setup

If you are in this exact sandbox and `.git` creation is still blocked, use the external metadata created during this session:

```bash
gh auth login -h github.com
gh repo create newbie1668/latte-art-tutor --private
git --git-dir=/private/tmp/latte-art-tutor.git --work-tree="$PWD" remote set-url origin https://github.com/newbie1668/latte-art-tutor.git
git --git-dir=/private/tmp/latte-art-tutor.git --work-tree="$PWD" push -u origin main
```

## Bundle Setup

A portable Git bundle is generated at `/private/tmp/latte-art-tutor-v1.bundle` after final snapshots in this sandbox. To recover it elsewhere:

```bash
git clone /private/tmp/latte-art-tutor-v1.bundle latte-art-tutor
cd latte-art-tutor
gh auth login -h github.com
gh repo create newbie1668/latte-art-tutor --private --source . --remote origin --push
```

If `gh auth status` reports an invalid token, re-run `gh auth login -h github.com` before creating or pushing the repository.

---
name: git-worktrees
description: Manage multiple Git working trees for parallel development
version: 1.0.0
author: Community
permissions:
  - bash
  - read
  - write
  - edit
---

# Git Worktrees Skill

This skill helps manage multiple Git working trees for parallel development workflows.

## Commands

### Create a new worktree
```bash
git worktree add <path> <branch>
```

### List worktrees
```bash
git worktree list
```

### Remove a worktree
```bash
git worktree remove <path>
```

## Examples

1. **Create worktree for feature branch:**
   ```bash
   git worktree add ../feature-branch feature/new-feature
   ```

2. **Switch between worktrees:**
   ```bash
   cd ../feature-branch
   ```

3. **Clean up worktrees:**
   ```bash
   git worktree remove ../feature-branch
   ```

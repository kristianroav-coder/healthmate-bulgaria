<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Hospital workspace
- Define general hospital modules in `src/lib/modules.ts` and derive navigation from that registry so every module is reachable without duplicating its definition.
- Keep the shared desktop controls in `AppShell`; use Radix menus for keyboard-accessible actions and do not represent external integrations as automatic connections.

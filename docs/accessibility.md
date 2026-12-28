# Accessibility

The target is WCAG 2.2 level AA, in glass, soft and matte, by day and by night ([ADR-0009](adr/0009-wcag-2-2-aa-as-the-accessibility-target.md)). It is a target and not a claim: nobody has audited the site.

## What a machine checks

| What                                                                                 | Where                         | When                                         |
| ------------------------------------------------------------------------------------ | ----------------------------- | -------------------------------------------- |
| axe finds nothing on 19 pages, in three materials, at 10:00 and at 23:00             | `tests/accessibility.spec.ts` | Each pull request, on a computer and a phone |
| Every icon has a name or words beside it, every control of the frame explains itself | `tests/accessibility.spec.ts` | Each pull request                            |
| The explanations show under the mouse, with the keyboard and under a long press      | `tests/accessibility.spec.ts` | Each pull request                            |
| Nothing is cut at 320 pixels                                                         | `tests/accessibility.spec.ts` | Each pull request, on a phone                |
| Every page of the sitemap has its language, one `h1` and no sideways scroll          | `tests/pages.spec.ts`         | Each pull request                            |
| Three pages can be read without JavaScript                                           | `tests/pages.spec.ts`         | Each pull request                            |
| Lighthouse gives 100 for accessibility on three pages                                | `scripts/lighthouse.mjs`      | Each pull request                            |
| The templates follow the rules of `eslint-plugin-vuejs-accessibility`                | `eslint.config.mjs`           | Each pull request                            |

The browser tests run again every night in Firefox and WebKit. WebKit reports and does not block.

## What a person must check

No result is recorded in this repository yet. After a large change of the interface, note the date, the tool, its version and what failed in the pull request.

| Check               | How                                                                               | It passes when                                                               |
| ------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Keyboard alone      | Tab, Shift+Tab, Enter, Space, arrows and Escape: menu, search, look, guide, games | Everything is reached, the focus is always visible, Escape closes and leaves |
| Skip link           | Load a page, press Tab once                                                       | « Skip to content » shows, and Enter goes there                              |
| Screen reader       | VoiceOver with Safari, NVDA with Firefox, TalkBack with Chrome                    | Names, states and live answers are read once, in order                       |
| Zoom                | 200 % and 400 % in a window of 1280 pixels                                        | Nothing is lost, only code and wide drawings scroll                          |
| Text spacing        | The text spacing of WCAG 1.4.12                                                   | Nothing is cut or covered                                                    |
| Less motion         | The system setting, then the motion dial at zero                                  | Scenes show their last image, nothing important is missing                   |
| Forced colors       | High contrast of Windows                                                          | Controls and focus stay visible                                              |
| Without color       | A grey screen                                                                     | Person and agent, profit and loss are still told apart                       |
| Size of the targets | Small buttons, on a phone                                                         | 24 by 24 pixels at least, or enough space around                             |
| Dragging            | Symbiose, the button to the top, the scenes                                       | A click or a key does the same thing                                         |

## Known limits

- **Size of the targets**: axe has a rule for WCAG 2.2 (`target-size`), off by default, and the tests do not turn it on. This criterion rests on the check by a person.
- **Comments**: the frame of Giscus belongs to another site. The tests leave it out.
- **3D scenes**: a drawing says nothing to a screen reader. The HTML beside it carries the content.
- **Open states**: axe reads pages as they load. Menus, the look desk, the guide and the full screen are used by the other tests, without axe.
- **Forced colors**: the style sheet has no rule of its own for them, and no test covers them.

## Where to fix what

- Colors and contrast: `app/utils/look.ts`, `app/assets/main.css`. The visitor can also ask for more contrast and larger text.
- Explanations of the controls: `app/assistant/hints.ts`, in both languages.
- A panel that closes on Escape and outside: `useDismiss()`. Less motion: `still()`, from `useLook()`.

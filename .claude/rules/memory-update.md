# Memory Update Rule

After completing ANY implementation task, always:

1. Update .claude/CLAUDE.md if:
    - A new layout or hook was added
    - Something from "What's Not Built Yet" is now done
    - A new critical rule was discovered
    - Keep under 200 lines

2. Update the relevant .claude/rules/*.md file if:
    - New routes were added → update the relevant domain file
    - New model/relationship was created → update database.md
    - New reusable component or hook was created → update frontend.md
    - New admin page was built → update admin-panel.md
    - New games feature was built → update games-module.md
    - New dashboard feature was built → update dashboard.md

3. If a new domain was built that has no rules file yet:
   Create a new .claude/rules/{domain}.md file for it.

Keep all rules files concise — descriptions only, no code blocks.

Update project memory files to reflect everything built in this session.

Session complete. Update all .claude/ memory files to reflect what was built today.

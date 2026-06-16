---
paths:
  - "resources/js/pages/Admin/**"
  - "app/Http/Controllers/Admin/**"
---

# Admin Panel Rules

Route prefix: admin. | Middleware: role:admin|moderator
Routes defined in: routes/admin.php

## Reference Implementation (read before building any admin page)
- resources/js/pages/Admin/Games/Index.tsx (+ columns.tsx, data-table.tsx, 
  row-actions.tsx, editable-cell.tsx)
- app/Http/Controllers/Admin/AdminGameController.php
- lib/export-csv.ts — CSV build/download helper

## Every Admin DataTable MUST have
- TanStack Table with server-side pagination, sort, search
- Column visibility dropdown
- CSV export (client-side via lib/export-csv.ts)
- Bulk actions with AlertDialog confirmation
- Soft delete + restore + force delete (single + bulk)
- Sonner toasts via useFlash()
- SortableHeader for all sortable columns
- Row actions via DropdownMenu (⋮ button)
- Bulk routes ALWAYS before resource routes in routes/admin.php

## Built Admin Pages
- /admin/dashboard — AdminDashboardController, deferred userStatistics 
  via GetUserStatistics action
- /admin/users — AdminUserController, full CRUD + bulk actions + 
  session management + verify/unverify email + reset 2FA
- /admin/games — AdminGameController, approve/reject/inline-edit + 
  community management via AdminGameMembershipController

## Self-Guards Pattern
Admin cannot delete/unverify/change-role of their own account.
Check: $user->id === auth()->id() → return back()->with('error', ...)

## Notable Patterns
- Approving a game requires cover image (ApproveGame returns false otherwise)
- Bulk-approve silently skips games without cover image
- withTrashed/onlyTrashed used for soft-delete-aware queries
- Sessions enriched with UserAgentParser + IpLocationResolver (cached 7d)
- Permission guard: users routes need permission:users.view middleware
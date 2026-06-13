# Bar Polska VR 

- email - mailtrap.io


Kilka praktycznych funkcji które dobrze pasują do admin panelu:

🔴 Must have
1. Column visibility — użytkownik chowa/pokazuje kolumny "DONE"
   [Columns ▼]  → checkbox lista: ☑ ID  ☑ Name  ☑ Email  ☐ Created
   TanStack Table ma to wbudowane — getToggleVisibilityHandler().fdsa - "DONE"
2. Status / Role badge — kolumna z rolą (admin, user) jako kolorowy Badge, plus filtr po roli w toolbarze:
   [All roles ▼] → Admin / User

🟡 Przydatne
3. Avatar + Name — zamiast samego tekstu, inicjały w kółku obok imienia (Shadcn Avatar). "DONE"
4. Export CSV — przycisk który pobiera zaznaczonych (lub wszystkich) jako plik CSV bez backendu, czysto w JS:
   [Export CSV] - "DONE"
5. Confirm email / Verify — bulk action "Verify selected" która ustawia email_verified_at = now() dla zaznaczonych. - "DONE"
6. Inline edit — kliknięcie w komórkę Name lub Email otwiera input bez dialogu (szybsza edycja). - "DONE"

🟢 Nice to have
7. Created at — relative time — zamiast 12.06.2025 wyświetlaj 3 days ago używając date-fns:
   npm install date-fns - "DONE"
8. Filters toolbar — filtrowanie po zakresie dat rejestracji:
   [From: ____] [To: ____] - "DONE"
9. Toast z Undo — po usunięciu toast z przyciskiem "Undo" który przez 5 sekund pozwala cofnąć (soft delete na backendzie). - "DONE"

Lista Promtow:

# Kontekst projektu

Use the laravel-inertia-react skill, laravel-best-practices

# Zadanie

Zaimplementuj role i uprawnienia używając spatie/laravel-permission:

1. Role: admin (pełny dostęp), moderator (gry i grupy, bez users),
   user (brak dostępu do panelu)
2. Permissions: users.view/create/update/delete, games.*,
   groups.view/moderate, meetups.manage
3. Seeder RolesAndPermissionsSeeder z rolami i przypisanymi uprawnieniami
4. Middleware: role:admin|moderator na całej grupie /admin,
   permission:users.view na routes users
5. Udostępnij roles i permissions przez HandleInertiaRequests do frontendu
6. Hook useCan() w React (can + hasRole)
7. Kolumna "Role" w users data-table jako Badge
   (admin=czerwony, moderator=niebieski, user=szary)
8. Select roli w user-form-dialog + syncRoles w update()
9. Zabezpieczenie: admin nie może zmienić własnej roli ani usunąć siebie
10. Przy tworzeniu nowego użytkownika (store) wymagaj wyboru roli:
    - walidacja: role required, musi istnieć w tabeli roles
    - po User::create() przypisz rolę przez assignRole()
    - domyślna rola w formularzu: "user"
    - Select z rolą w formularzu tworzenia użytkownika



Analyze the existing Admin Users implementation and create a detailed implementation plan.

Context:

Project: Bar Polska VR

Stack:
- Laravel 13
- React
- TypeScript
- Inertia.js
- Tailwind CSS
- shadcn/ui
- TanStack Table
- Laravel Wayfinder

Current state:

- Admin Users index page exists.
- Users are displayed in a DataTable.
- Server-side pagination implemented.
- Server-side search implemented.
- Server-side sorting implemented.
- Actions dropdown exists.
- Edit action exists in the table.

Goal:

Implement a dedicated Admin User Edit page.

Requirements:

1. Clicking Edit in the Users DataTable should navigate to a dedicated page.

2. Create a complete user profile management page.

3. The page should contain the following sections:

Profile
- Avatar
- Name
- Email

Email Verification
- Current status
- Verify Email action
- Unverify Email action

Security
- Two Factor Authentication status
- Reset 2FA action
- Last Login
- Last Activity

Account Information
- User ID
- Created At
- Updated At

Danger Zone
- Soft Delete User
- Restore User

4. Use shadcn/ui components only.

5. Use existing project patterns.

6. Follow Laravel Wayfinder conventions.

7. Use FormRequest validation.

8. Use TypeScript strict typing.

9. Use reusable components where appropriate.

10. Avoid introducing unnecessary complexity.

Deliverables:

Create a detailed implementation plan before making any code changes.

The plan should include:

- Backend changes
- Routes
- Controllers
- Form Requests
- Database considerations
- Frontend pages
- Components
- TypeScript types
- Validation
- Security considerations
- UX considerations

Before creating the plan:

- Inspect the existing Admin Users implementation.
- Reuse existing patterns already present in the codebase.
- Identify components that can be shared.
- Minimize duplication.
- Suggest improvements if current architecture should be adjusted.

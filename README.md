# Bar Polska VR 

- email - mailtrap.io


Kilka praktycznych funkcji które dobrze pasują do admin panelu:

🔴 Must have
1. Column visibility — użytkownik chowa/pokazuje kolumny "DONE"
   [Columns ▼]  → checkbox lista: ☑ ID  ☑ Name  ☑ Email  ☐ Created
   TanStack Table ma to wbudowane — getToggleVisibilityHandler().fdsa
2. Status / Role badge — kolumna z rolą (admin, user) jako kolorowy Badge, plus filtr po roli w toolbarze:
   [All roles ▼] → Admin / User

🟡 Przydatne
3. Avatar + Name — zamiast samego tekstu, inicjały w kółku obok imienia (Shadcn Avatar). "DONE"
4. Export CSV — przycisk który pobiera zaznaczonych (lub wszystkich) jako plik CSV bez backendu, czysto w JS:
   [Export CSV]
5. Confirm email / Verify — bulk action "Verify selected" która ustawia email_verified_at = now() dla zaznaczonych.
6. Inline edit — kliknięcie w komórkę Name lub Email otwiera input bez dialogu (szybsza edycja).

🟢 Nice to have
7. Created at — relative time — zamiast 12.06.2025 wyświetlaj 3 days ago używając date-fns:
   npm install date-fns
8. Filters toolbar — filtrowanie po zakresie dat rejestracji:
   [From: ____] [To: ____]
9. Toast z Undo — po usunięciu toast z przyciskiem "Undo" który przez 5 sekund pozwala cofnąć (soft delete na backendzie).


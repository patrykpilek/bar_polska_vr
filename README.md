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


---
🎮 Część publiczna / zwykły użytkownik

Strony marketingowe (dostępne bez logowania)

- Strona główna (/) — landing page społeczności VR (sekcje: hero z hasłami, gry, galeria zdjęć ze spotkań „Bigscreen Bar", sekcje promocyjne)
- Turnieje (/tournament) — strona turniejów
- Gry (/game) — strona z grami (Among Us, Assetto Corsa, Beat Saber, Bigscreen, Vegas Infinite)
- Nawigacja: Główna, Turnieje, Spotkania, Gry, Poradniki (responsywna, z menu mobilnym)
- Dynamiczne ładowanie obrazów ze storage (z fallbackiem)

Uwierzytelnianie (Laravel Fortify)

- Rejestracja konta (/register)
- Logowanie / wylogowanie (/login, /logout)
- Reset hasła — „zapomniałem hasła" + ustawienie nowego (/forgot-password, /reset-password)
- Weryfikacja adresu e-mail (link weryfikacyjny + ponowne wysłanie)
- Potwierdzenie hasła (password confirmation gate dla wrażliwych akcji)
- Uwierzytelnianie dwuskładnikowe (2FA / TOTP):
    - włączanie/wyłączanie
    - kod QR
    - klucz tajny
    - kody odzyskiwania (recovery codes) + ich regeneracja
    - challenge 2FA przy logowaniu

Panel użytkownika (po zalogowaniu)

- Dashboard (/dashboard)
- Ustawienia profilu (/settings/profile) — edycja imienia/e-maila (zmiana e-maila resetuje weryfikację), usunięcie własnego konta
- Ustawienia bezpieczeństwa (/settings/security) — zmiana hasła, zarządzanie 2FA
- Wygląd (/settings/appearance) — motyw jasny/ciemny (przełącznik appearance)

  ---
🛠 Panel administratora (/admin)

▎ Dostęp chroniony middleware auth + verified.

Dashboard admina (/admin/dashboard)

- Statystyki użytkowników (ładowane jako deferred props z animacją):
    - łączna liczba użytkowników
    - zweryfikowani / niezweryfikowani
    - usunięci (soft-deleted)
    - aktywni w ciągu ostatnich 24h (na podstawie sesji)

Zarządzanie użytkownikami (/admin/users)

Zaawansowana tabela danych (data-table) z:
- Wyszukiwaniem (po imieniu i e-mailu)
- Sortowaniem (id, imię, e-mail, daty utworzenia/aktualizacji, ostatnie logowanie, ostatnia aktywność, 2FA, weryfikacja)
- Filtrowaniem po dacie utworzenia (od–do)
- Paginacją (konfigurowalna liczba na stronę)
- Przełącznikiem kosza (widok usuniętych użytkowników)
- Kolumnami: ostatnie logowanie, ostatnia aktywność

Akcje pojedyncze:
- Tworzenie użytkownika (modal/dialog)
- Edycja inline (imię/e-mail bezpośrednio w komórce)
- Edycja na dedykowanej stronie (/admin/users/{user}/edit)
- Usunięcie (soft delete) — z toastem „cofnij" (undo)
- Przywracanie usuniętego
- Trwałe usunięcie (force delete)
- Weryfikacja / cofnięcie weryfikacji e-maila
- Reset 2FA użytkownika

Akcje masowe (bulk):
- Masowe usuwanie (soft delete)
- Masowe przywracanie
- Masowe trwałe usuwanie
- Masowa weryfikacja e-maili

Strona edycji użytkownika zawiera sekcje:
- Profil (dane podstawowe)
- Informacje o koncie
- Weryfikacja e-maila
- Bezpieczeństwo
- Zarządzanie sesjami — lista aktywnych sesji, wygaszanie pojedynczej sesji, wygaszanie wszystkich innych sesji, wymuszenie wylogowania (force logout)
- Danger zone (usuwanie)

Zabezpieczenia: admin nie może usunąć/cofnąć weryfikacji własnego konta ani wygasić własnej sesji.

  ---
⚙️ Stos technologiczny

Laravel 13 · PHP 8.5 · Inertia.js v2 · React 19 · TailwindCSS v4 · Fortify (auth) · Wayfinder (typowane route'y) · Pest (testy). Sesje w bazie danych, soft deletes, śledzenie last_login_at / last_activity_at.

  ---
⚠️ Uwaga (potencjalna luka): panel admina jest chroniony tylko przez auth + verified — nie ma sprawdzania roli/uprawnień admina (brak pola is_admin/role w modelu User). Każdy zalogowany i zweryfikowany użytkownik ma obecnie dostęp do całego panelu admina. Chcesz, żebym dodał autoryzację ról?

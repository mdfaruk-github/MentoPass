# REQ-010 — Admin — Category Management

## Status
Priority: Medium | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Admin Category Management module allows the Platform Admin to maintain the master list of event categories used across the platform. Categories appear in the event creation form (organizer selects a category for their event) and on the public Events Listing and Home Page as filter pills. The admin has full control — adding new categories, editing existing ones, and enabling or disabling them without deleting.

---

## User Journey

### Journey 1 — Add a New Category
1. Admin navigates to `/admin/dashboard/categories`
2. Sees the current list of all categories with their status
3. Clicks "Add Category"
4. Enters category name and optional display order
5. Saves — new category is created with status `active`
6. Category immediately appears in the organizer event creation dropdown and public filters

### Journey 2 — Edit a Category
1. Admin clicks "Edit" on an existing category
2. Updates the category name or display order
3. Saves — changes apply immediately across the platform

### Journey 3 — Disable a Category
1. Admin clicks "Disable" on an active category
2. Category status changes to `inactive`
3. Category no longer appears in the organizer event creation dropdown
4. Category no longer appears in public filter pills on the listing and home pages
5. Existing events already assigned to this category retain their category — it is displayed as-is on their event pages

### Journey 4 — Re-enable a Category
1. Admin clicks "Enable" on an inactive category
2. Category status changes to `active`
3. Category reappears in the organizer event creation dropdown and public filters

---

## Functional Requirements

### Category List
- FR-001: Display a list of all categories with columns: Name, Status, Display Order, Event Count, Actions
- FR-002: Status badge — Active (green), Inactive (grey)
- FR-003: Event Count shows the number of approved active events currently assigned to each category
- FR-004: List is sortable by Display Order
- FR-005: Filter list by status — All / Active / Inactive

### Add Category
- FR-006: "Add Category" button opens an inline form or modal
- FR-007: Fields: Category Name (required), Display Order (optional — integer)
- FR-008: Category Name must be unique — inline error if duplicate
- FR-009: New category defaults to `active` status on creation

### Edit Category
- FR-010: "Edit" opens the same form pre-filled with current values
- FR-011: Category Name and Display Order are editable
- FR-012: Changes apply immediately across the platform on save

### Enable / Disable
- FR-013: "Disable" sets category status to `inactive` — toggle button changes to "Enable"
- FR-014: "Enable" sets category status to `active` — toggle button changes to "Disable"
- FR-015: Disabling does not affect existing events already assigned to the category

### Delete
- FR-016: "Delete" is available only on categories with zero events assigned (Event Count = 0)
- FR-017: Delete requires a confirmation dialog before proceeding
- FR-018: Categories with assigned events cannot be deleted — only disabled

---

## Business Rules

- BR-001: Only `active` categories appear in the organizer event creation dropdown and public filter pills
- BR-002: Disabling a category does not remove it from events already assigned — those events retain their category label
- BR-003: Category names must be unique — case-insensitive (e.g. "Concert" and "concert" are treated as the same)
- BR-004: Display Order controls the sequence of category pills on the public pages — lower number appears first
- BR-005: If Display Order is not set, categories are sorted alphabetically
- BR-006: Deleting a category is only permitted if no events (any status) are assigned to it
- BR-007: At least one active category must exist on the platform at all times — the last active category cannot be disabled

---

## Acceptance Criteria

- [ ] Category list displays all categories with correct status, event count, and display order
- [ ] New category appears immediately in organizer event creation dropdown and public filters after creation
- [ ] Duplicate category name (case-insensitive) is rejected with an inline error
- [ ] Editing a category name updates it immediately across the platform
- [ ] Disabling a category removes it from public filters and organizer dropdown immediately
- [ ] Existing events assigned to a disabled category retain their category label
- [ ] Re-enabling a category restores it to public filters and organizer dropdown
- [ ] Delete is only available on categories with zero assigned events
- [ ] Delete requires confirmation dialog before proceeding
- [ ] Last active category cannot be disabled
- [ ] Display order controls category pill sequence on public pages

---

## Out of Scope — MVP-1

- Category icons or images (text labels only in MVP-1)
- Nested categories or subcategories
- Organizer-suggested categories (organizers cannot propose new categories)
- Category-specific commission rules (global and per-event commission only)

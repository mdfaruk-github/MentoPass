# Component Dependency Map — MentoPass MVP-1

> Shows which frontend components call which backend services, and which backend services depend on other services.

---

## Frontend → Backend Dependencies

### Public Website
```
HeroSlider          → EventService.listEvents(featured=true)
CategoryPills       → CategoryService.listCategories(activeOnly=true)
EventsGrid          → EventService.listEvents(filters)
EventCard           → (receives event data from EventsGrid — no direct API call)
EventHeroBanner     → (receives event data from page — no direct API call)
EventIdentityBar    → (receives event data from page — no direct API call)
EventDescriptionSection → (renders stored rich text — no API call)
TicketTierGrid      → TicketTierService.listTiers(eventId)
TicketTierCard      → (receives tier data from TicketTierGrid)
StickyBuyButton     → (driven by tier availability state)
ContactForm         → ContactService.saveMessage()
                    → EmailService.sendContactAutoReply()
```

### Checkout Flow
```
PurchaseModal       → TicketTierService.reserveQuantity()
RegistrationForm    → (local state — no API until submit)
OrderSummary        → (computed from local state)
PaymentMethodSelector → (local state)
PurchaseModal submit → OrderService.createOrder()
                     → CommissionService.calculateCommission()
                     → PaymentService.initiatePayment()
PaymentService callback → OrderService.confirmOrder()
                        → TicketTierService.decrementQuantity()
                        → PayoutService.creditBalance()
                        → EmailService.sendQRTicketEmail()
OrderConfirmationPage → OrderService.getOrder()
```

### Organizer Panel
```
OrganizerDashboardStats → OrderService.listOrdersByEvent() [aggregated]
                        → CommissionService.getEffectiveRate()
OrganizerEventsList     → EventService.listOrganizerEvents()
AttendeeTable           → OrderService.listOrdersByEvent()
AttendeeTable (CSV)     → OrderService.exportAttendeesCSV()
PayoutStatusCard        → PayoutService.getOrganizerPayoutHistory()
EventCreateStepper      → CategoryService.listCategories()
                        → EventService.createEvent() / updateEvent()
                        → StorageService.uploadImage() [banner, on step 3]
TicketTierForm          → TicketTierService.createTier() / updateTier()
ReviewSubmitStep        → EventService.submitForApproval()
OrganizerProfileForm    → OrganizerService.updateProfile()
                        → StorageService.uploadImage() [logo]
ChangePasswordForm      → AuthService.resetPassword()
```

### Admin Panel
```
OrganizerListTable      → OrganizerService.listOrganizers()
OrganizerProfileView    → OrganizerService.getOrganizerById()
                        → OrganizerService.getStatusHistory()
                        → EventService.listOrganizerEvents()
OrganizerStatusActions  → OrganizerService.updateStatus()
                        → EmailService.send[Approval|Rejection|Reinstatement]()
EventModerationTable    → EventService.listEvents(filters)
EventAdminDetailView    → EventService.getEventBySlug() or getEventById()
EventModerationActions  → EventService.[approveEvent|rejectEvent|takeDownEvent|restoreEvent]()
                        → EmailService.send[EventApproval|EventRejection|EventTakedown]()
                        → EmailService.sendBuyerTakedownNotification() [on takedown]
CategoryListTable       → CategoryService.listCategories()
CategoryForm            → CategoryService.[createCategory|updateCategory]()
CommissionConfigForm    → CommissionService.[setGlobalRate|setFreeEventsToggle]()
                        → CommissionService.getChangeHistory()
EventCommissionOverride → CommissionService.[setEventOverride|removeEventOverride]()
PayoutQueueTable        → PayoutService.getPendingPayouts()
PayoutEntryDetail       → PayoutService.[markProcessing|markCompleted]()
AutoPayoutConfig        → PayoutService (payout settings)
AnalyticsSummaryCards   → AnalyticsService.getPlatformSummary()
EventBreakdownTable     → AnalyticsService.getEventBreakdown()
```

---

## Backend Service → Service Dependencies

```
OrderService
    └── CommissionService.calculateCommission()
    └── CommissionService.recordCommission()
    └── TicketTierService.reserveQuantity()
    └── TicketTierService.decrementQuantity()
    └── PayoutService.creditBalance()
    └── EmailService.sendQRTicketEmail()

PaymentService
    └── OrderService.confirmOrder()
    └── OrderService.failOrder()

EventService
    └── StorageService.uploadImage() [banner]
    └── EmailService.send[EventApproval|EventRejection|EventTakedown]()
    └── EmailService.sendBuyerTakedownNotification()
    └── OrderService.getOrdersByEvent() [to find buyers on takedown]

OrganizerService
    └── StorageService.uploadImage() [logo]
    └── EmailService.send[OrganizerApproval|Rejection|Reinstatement]()

AuthService
    └── OrganizerService.getOrganizerByEmail()
    └── AdminService.getAdminByEmail()
    └── EmailService.sendPasswordResetEmail()

CommissionService
    └── (no service dependencies — pure calculation)

PayoutService
    └── (reads order data — via OrderService interface)

AnalyticsService
    └── (reads aggregated data — no service dependencies)

ContactService
    └── EmailService.sendContactAutoReply()

StorageService
    └── (no service dependencies — external storage only)

EmailService
    └── (no service dependencies — external email provider only)
```

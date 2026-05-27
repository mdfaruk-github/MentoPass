# Unit 3 — Organizer Panel — Business Logic Model

---

## Commission Calculation (backend — stats endpoint)

```
commission_config: { commission_type, commission_value }

if commission_type === 'percentage':
    payable_to_mentopass = gross_revenue × (commission_value / 100)
    sub_label = "{commission_value}% commission"

if commission_type === 'fixed':
    payable_to_mentopass = commission_value × total_registered
    sub_label = "৳{commission_value} per registration"
```

## Stats Calculation (backend — stats endpoint)

```
total_registered  = COUNT(registrations WHERE event_id = X AND status IN ['approved', 'confirmed'])
gross_revenue     = SUM(amount_paid FROM registrations WHERE event_id = X AND status IN ['approved', 'confirmed'])

per tier:
  quantity_sold = COUNT(registrations WHERE ticket_tier_id = T AND status IN ['approved', 'confirmed'])
  available     = tier.quantity - quantity_sold
  revenue       = SUM(amount_paid FROM registrations WHERE ticket_tier_id = T AND status IN ['approved', 'confirmed'])
```

## Registration Filter Logic (frontend)

```
filter: 'all' | 'pending' | 'approved' | 'rejected'

filtered = filter === 'all'
    ? registrations
    : registrations.filter(r => r.status === filter)

counts = {
    all:      registrations.length,
    pending:  registrations.filter(r => r.status === 'pending').length,
    approved: registrations.filter(r => r.status === 'approved').length,
    rejected: registrations.filter(r => r.status === 'rejected').length,
}
```

## Excel Export Logic (frontend — xlsx package)

```
rows = filtered.map(r => ({
    'Name':             r.name,
    'Email':            r.email,
    'Phone':            r.phone,
    'Designation':      r.designation,
    'Organization':     r.organization,
    'Ticket Tier':      r.ticket_tier_name,
    'Status':           r.status,
    'Payment Method':   r.payment_method,
    'Transaction No.':  r.transaction_number,
    'Sender Number':    r.sender_number,
    'Bank Name':        r.bank_name,
    'Amount Paid (৳)':  r.amount_paid,
    'Payment Date':     r.payment_date,
    'Registered At':    r.created_at,
}))

filename = `{event.title} - Registrations - {filterLabel} - {today YYYY-MM-DD}.xlsx`
```

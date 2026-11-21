# ERD — GG Accommodation Real Estate

## Inheritance Strategy

| Entity | Strategy | Notes |
|--------|----------|-------|
| Users | TPH (Table Per Hierarchy) | Single `users` table with `role` discriminator (`agent`, `tenant`, `landlord`, `admin`) |
| Properties | TPH | Single `properties` table with `listing_type` discriminator (`sale`, `rental`) |
| Agents/Tenants/Landlords | Role-based profiles | Separate profile tables linked 1:1 to `users` |

---

## Tables

### `users` (TPH base)
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, references `auth.users(id)` |
| email | TEXT | NOT NULL, UNIQUE |
| full_name | TEXT | NOT NULL |
| role | TEXT | NOT NULL, CHECK: `agent` \| `tenant` \| `landlord` \| `admin` |
| phone | TEXT | |
| avatar_url | TEXT | |
| created_at | TIMESTAMPTZ | DEFAULT now() |
| updated_at | TIMESTAMPTZ | DEFAULT now() |

### `agents`
| Column | Type | Constraints |
|--------|------|-------------|
| user_id | UUID | PK, FK → `users(id)` |
| license_number | TEXT | UNIQUE |
| commission_rate | DECIMAL(5,4) | DEFAULT 0.0250 |
| created_at | TIMESTAMPTZ | DEFAULT now() |

### `tenants`
| Column | Type | Constraints |
|--------|------|-------------|
| user_id | UUID | PK, FK → `users(id)` |
| emergency_contact | TEXT | |
| created_at | TIMESTAMPTZ | DEFAULT now() |

### `landlords`
| Column | Type | Constraints |
|--------|------|-------------|
| user_id | UUID | PK, FK → `users(id)` |
| company_name | TEXT | |
| created_at | TIMESTAMPTZ | DEFAULT now() |

### `properties` (TPH)
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| title | TEXT | NOT NULL |
| description | TEXT | |
| address | TEXT | NOT NULL |
| city | TEXT | NOT NULL |
| state | TEXT | NOT NULL |
| zip_code | TEXT | NOT NULL |
| price | DECIMAL(12,2) | NOT NULL |
| listing_type | TEXT | NOT NULL, CHECK: `sale` \| `rental` |
| status | TEXT | NOT NULL, DEFAULT `available`, CHECK: `available` \| `sold` \| `rented` \| `pending` |
| bedrooms | INTEGER | |
| bathrooms | INTEGER | |
| square_feet | INTEGER | |
| landlord_id | UUID | FK → `landlords(user_id)` |
| agent_id | UUID | FK → `agents(user_id)` |
| created_at | TIMESTAMPTZ | DEFAULT now() |
| updated_at | TIMESTAMPTZ | DEFAULT now() |

### `property_images`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| property_id | UUID | NOT NULL, FK → `properties(id)` |
| image_url | TEXT | NOT NULL (ImageKit URL) |
| alt_text | TEXT | |
| is_primary | BOOLEAN | DEFAULT false |
| sort_order | INTEGER | DEFAULT 0 |
| created_at | TIMESTAMPTZ | DEFAULT now() |

### `leases`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| property_id | UUID | NOT NULL, FK → `properties(id)` |
| tenant_id | UUID | NOT NULL, FK → `tenants(user_id)` |
| landlord_id | UUID | NOT NULL, FK → `landlords(user_id)` |
| agent_id | UUID | FK → `agents(user_id)` |
| start_date | DATE | NOT NULL |
| end_date | DATE | NOT NULL |
| monthly_rent | DECIMAL(12,2) | NOT NULL |
| security_deposit | DECIMAL(12,2) | NOT NULL |
| status | TEXT | NOT NULL, DEFAULT `active`, CHECK: `active` \| `expired` \| `terminated` |
| created_at | TIMESTAMPTZ | DEFAULT now() |
| updated_at | TIMESTAMPTZ | DEFAULT now() |

### `payments`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| lease_id | UUID | NOT NULL, FK → `leases(id)` |
| amount | DECIMAL(12,2) | NOT NULL |
| payment_date | DATE | |
| due_date | DATE | NOT NULL |
| status | TEXT | NOT NULL, DEFAULT `pending`, CHECK: `paid` \| `pending` \| `overdue` |
| payment_method | TEXT | |
| transaction_id | TEXT | |
| created_at | TIMESTAMPTZ | DEFAULT now() |

### `notifications`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| user_id | UUID | NOT NULL, FK → `users(id)` |
| title | TEXT | NOT NULL |
| message | TEXT | NOT NULL |
| type | TEXT | NOT NULL, DEFAULT `in_app`, CHECK: `email` \| `push` \| `in_app` |
| is_read | BOOLEAN | DEFAULT false |
| created_at | TIMESTAMPTZ | DEFAULT now() |

### `news_cache`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| title | TEXT | NOT NULL |
| content | TEXT | |
| source | TEXT | |
| url | TEXT | |
| cached_at | TIMESTAMPTZ | DEFAULT now() |
| expires_at | TIMESTAMPTZ | |

---

## Relationships
users 1 ──< agents (1:1) users 1 ──< tenants (1:1) users 1 ──< landlords (1:1)

landlords 1 ──< properties (1:M) agents 1 ──< properties (1:M) properties 1 ──< property_images (1:M) properties 1 ──< leases (1:M) tenants 1 ──< leases (1:M) landlords 1 ──< leases (1:M) agents 1 ──< leases (1:M) leases 1 ──< payments (1:M) users 1 ──< notifications (1:M)


---

## Audit Fields

All tables include: `created_at` (TIMESTAMPTZ DEFAULT now()), `updated_at` (TIMESTAMPTZ DEFAULT now()).

Add triggers to auto-update `updated_at` on row changes.

# Database Design & Schema Mapping

## 1. Core Principles
When migrating from uniCloud (MongoDB/NoSQL) to PostgreSQL (Relational), we adopt the following strategy:
1.  **JSONB Usage**: For deeply nested structures or flexible display-only data (like `agenda`, `ticket_types`, `wx_stats`), we use PostgreSQL's `JSONB` type. This avoids creating too many small tables.
2.  **Array Types**: Use PG's powerful `ARRAY` type for simple lists like `roles` or `tags`.
3.  **Key Preservation**: We keep the `id` field as `String` (VARCHAR) to store the original MongoDB `_id` during migration to preserve relationships.
4.  **Relationships**: Explicit Foreign Keys are used where clear relationships exist (`user_id`, `item_id`).

## 2. Table Definitions

### Users Table (`users`)
*Maps to: `uni-id-users`*

| Field | PG Type | Description |
| :--- | :--- | :--- |
| `id` | `VARCHAR` | PK (Mapping `_id`) |
| `username` | `VARCHAR` | Username |
| `mobile` | `VARCHAR` | Mobile (Unique) |
| `role` | `VARCHAR[]` | Roles array (admin, editor) |
| `type` | `VARCHAR[]` | Identity types (student, vip) |
| `score` | `INTEGER` | Points |
| `balance` | `INTEGER` | Balance (in cents) |
| `wx_openid` | `JSONB` | Wechat OpenIDs and UnionIDs |
| `inviter_uid` | `VARCHAR[]` | List of inviter IDs |
| `created_at` | `TIMESTAMP` | Registration time |

### Orders Table (`orders`)
*Maps to: `orders`*

| Field | PG Type | Description |
| :--- | :--- | :--- |
| `id` | `VARCHAR` | Order ID |
| `user_id` | `VARCHAR` | FK -> users.id |
| `item_id` | `VARCHAR` | Target Object ID |
| `item_type` | `VARCHAR` | `activity`, `course`, `product` |
| `amount` | `INTEGER` | Amount |
| `currency` | `VARCHAR` | `CNY` or `POINTS` |
| `status` | `INTEGER` | 0:Pending, 1:Paid, 2:Cancelled |
| `payment_method` | `VARCHAR` | `wechat`, etc |
| `paid_at` | `TIMESTAMP` | Payment Time |

### Activities Table (`activities`)
*Maps to: `activities`*

| Field | PG Type | Description |
| :--- | :--- | :--- |
| `id` | `VARCHAR` | Activity ID |
| `title` | `VARCHAR` | Title |
| `start_date` | `TIMESTAMP` | Start Time |
| `location` | `JSONB` | Location {name, address, lat, lng} |
| `price` | `INTEGER` | Price |
| `status` | `INTEGER` | 0:Draft, 1:Active... |
| `agenda` | `JSONB` | Array of agenda items |
| `ticket_types` | `JSONB` | Ticket configurations |
| `registration_stats`| `JSONB` | Registration statistics |

### Products Table (`products`)
*Maps to: `products`*

| Field | PG Type | Description |
| :--- | :--- | :--- |
| `id` | `VARCHAR` | ID |
| `name` | `VARCHAR` | Name |
| `price` | `INTEGER` | Price |
| `status` | `INTEGER` | Audit status |
| `features` | `JSONB` | Product features |
| `stats` | `JSONB` | Stats |

## 3. Next Steps
- **Migration Scripts**: We need to write Python scripts to read the exported JSON data and insert it into these PG tables.
- **Join Tables**: For many-to-many relationships (like activity registrations), we might want to create a separate `registrations` table (`user_id`, `activity_id`, `status`), even if it wasn't explicit in the NoSQL schema (often stored as an array in User or Activity).

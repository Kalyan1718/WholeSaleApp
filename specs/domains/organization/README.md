# Domain KT: Organization & Users (`organization`)

> **Source of Truth:** `wholesalesapp/src/main/java/com/harinifoods/wholesale/modules/organization/**`

## Entities
- `Organization`, `Branch`
- `User`, `Role`, `UserRole` (composite key `UserRoleId`)

## Controllers & Services
- `OrganizationController` -> `OrganizationService` (organization & branch management via `OrganizationDto`, `BranchDto`, `OrganizationCreateRequest`, `BranchCreateRequest`).
- `UserController` -> `UserService` (user management & login via `UserDto`, `RoleDto`, `UserCreateRequest`, `UserLoginRequest`).

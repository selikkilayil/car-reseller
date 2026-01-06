# Hidden Admin Tools

## Data Integrity Check - Hidden Tool

### Access Method
**URL Only**: `/data-integrity`

The Data Integrity Check page is intentionally **hidden from the navigation menu** and only accessible via direct URL. This makes it a diagnostic tool for administrators who know about it.

### Why Hidden?

1. **Reduces Clutter**: Normal users don't need to see diagnostic tools
2. **Admin-Only Feature**: Only admins can use it anyway
3. **Diagnostic Tool**: Not part of regular workflow
4. **Clean UI**: Keeps sidebar focused on main features

### How to Access

#### For Admins:
1. Type `/data-integrity` in the browser address bar
2. Or bookmark the URL for quick access
3. Page will load with full functionality

#### For Non-Admins:
1. Can access the URL
2. Will see "Access Denied" message
3. Cannot view or use any features

### Security

Even though it's hidden from the menu:
- ✅ **Frontend protection**: Shows "Access Denied" for non-admins
- ✅ **API protection**: Returns 403 for non-admins
- ✅ **Middleware protection**: Requires login
- ✅ **Permission checks**: Validates admin role

### Other Hidden Tools

Currently, the Data Integrity Check is the only hidden tool, but this pattern can be used for:

- **Database maintenance tools**
- **System diagnostics**
- **Advanced configuration**
- **Debug utilities**
- **Performance monitoring**

### Implementation Pattern

```typescript
// 1. Create the page at /app/hidden-tool/page.tsx
// 2. Add admin check in the component
if (user?.role !== 'ADMIN') {
  return <AccessDenied />
}

// 3. Add API protection
const auth = await requireAuth(req, Permissions.canManageUsers)

// 4. Don't add to navItems in Sidebar.tsx
// 5. Access via direct URL only
```

### Benefits

1. **Clean Interface**: Main navigation stays focused
2. **Power User Tools**: Advanced features available when needed
3. **Security**: Hidden doesn't mean insecure
4. **Flexibility**: Easy to add more hidden tools

### Documentation

Since it's hidden, make sure to document:
- **URL path**: Where to find it
- **Purpose**: What it does
- **Access level**: Who can use it
- **Instructions**: How to use it

### Future Hidden Tools

Potential candidates for hidden admin tools:
- `/system-info` - Server and database status
- `/audit-log` - User activity tracking
- `/performance` - System performance metrics
- `/backup-restore` - Data backup utilities
- `/config` - Advanced system configuration

## Summary

The Data Integrity Check is now a **hidden admin tool**:
- ✅ Removed from sidebar navigation
- ✅ Accessible via `/data-integrity` URL
- ✅ Admin-only access with proper security
- ✅ Clean UI without clutter
- ✅ Maintains full functionality

This approach keeps the interface clean while providing powerful diagnostic tools for administrators who need them.
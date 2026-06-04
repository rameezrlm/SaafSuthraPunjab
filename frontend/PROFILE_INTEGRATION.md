# Profile Edit Integration - Documentation

## Overview
This document explains the frontend integration with the backend profile management routes.

## Files Used/Modified

### 1. `src/utils/apiClient.js` (Existing)
**Purpose**: API helper for authenticated requests with automatic token handling.

**Functions**:
- `get(path, opts)`: GET requests with Bearer token
- `post(path, body, opts)`: POST requests with Bearer token
- `put(path, body, opts)`: PUT requests with Bearer token
- `patch(path, body, opts)`: PATCH requests with Bearer token
- `delete(path, opts)`: DELETE requests with Bearer token

**Features**:
- Automatically retrieves and includes JWT token from localStorage (key: `relife.token`)
- Normalizes error responses into thrown Errors with `.code` field
- Configurable base URL via `VITE_RELIFE_API_BASE_URL` environment variable
- Supports Vite proxy in development

**API Called**: All profile endpoints through this helper

---

### 2. `src/pages/profile/EditProfilePage.jsx` (Modified)
**Changes**:
- Full backend integration using `apiClient`
- Implemented loading states (initial load, save, delete)
- Added form validation (name, email, phone)
- Error handling with toast notifications
- Image upload via file input with base64 preview
- Profile data fetched on component mount
- Updates AuthContext after successful profile update
- Discard changes functionality
- Delete account with confirmation
- DOB dropdowns with populated options (days 1-31, months, years last 100)
- Gender selection
- About/bio field (maps to `address` in backend)

**State Management**:
- `initialLoading`: Initial data fetch
- `loading`: Profile update in progress
- `isDeleting`: Account deletion in progress
- `name`, `email`, `phone`, `about`, `avatar`: Form fields
- `bDay`, `bMonth`, `bYear`: Date of birth components
- `gender`: Gender selection
- `errors`: Validation errors

**API Called**:
- `GET /profile/me` on mount (fetch profile data)
- `PUT /profile/me` on save (update profile)
- `DELETE /profile/me` on delete (delete account)

**Backend Fields Mapped**:
- `name` → `name`
- `email` → `email`
- `phone` → `phone`
- `about` → `address` (backend uses address for bio)
- `avatar` → `avatar.url` (object with url property)
- `gender` → `gender`
- `bDay/bMonth/bYear` → `dob` (Date object)

---

### 3. `src/components/layout/Navbar.jsx` (Modified)
**Changes**:
- Updated profile avatar display to use `user?.avatar` (simplified)
- Falls back to default image if no avatar
- Applied to both navbar dropdown and profile button

**API Called**: None (uses AuthContext user data)

---

### 4. `src/pages/profile/PublicProfilePage.jsx` (Modified)
**Changes**:
- Updated avatar display to handle both `avatar?.url` and `avatar` formats
- Simplified to use `user?.avatar` directly

**API Called**: None (uses location state or AuthContext)

---

### 5. `src/app/routes.jsx` (Modified)
**Changes**:
- Added `RequireAuth` wrapper to `/edit-profile` route
- Ensures only authenticated users can access profile editing

**API Called**: None (route configuration)

---

## Backend Integration Points

### Profile Schema (UserModel)
The backend UserModel supports the following fields:
- `name`: Full name (required)
- `email`: Email address (required, unique)
- `phone`: Phone number (optional)
- `location`: Location (optional)
- `dob`: Date of birth (optional, Date type)
- `gender`: Gender (optional, String)
- `address`: Address/bio (optional)
- `avatar`: Object with `public_id` and `url` (optional)
- `password`: Password (required, not returned in API responses)

### API Endpoints Used
1. **GET `/profile/me`**
   - Fetches current user profile
   - Returns user object without password
   - Called in: `EditProfilePage` on mount

2. **PUT `/profile/me`**
   - Updates profile fields
   - Accepts: name, email, phone, address, avatar, gender, dob
   - Returns updated user object
   - Called in: `EditProfilePage` on save

3. **DELETE `/profile/me`**
   - Permanently deletes user account
   - Returns success message
   - Called in: `EditProfilePage` on delete

4. **PUT `/profile/change-password`**
   - Changes user password
   - Accepts: oldPassword, newPassword
   - Returns success message
   - Not currently used in UI

---

## Features Implemented

### 1. Profile Data Fetching
- Automatically fetches profile data on page load
- Displays current: name, email, phone, address (bio), avatar, gender, DOB
- Loading spinner during initial fetch
- Error toast if fetch fails

### 2. Profile Editing
- Editable fields: name, email, phone, address (bio), gender, DOB
- Avatar update via file upload (converts to base64)
- Live image preview after upload
- File size validation (max 5MB)
- Form validation with inline error messages
- Save button with loading state

### 3. Date of Birth Selection
- Day dropdown: 01-31
- Month dropdown: January-December
- Year dropdown: Last 100 years
- Properly formats to Date object for backend

### 4. Error Handling
- API errors displayed via toast notifications
- Validation errors shown inline with red borders
- Network error handling
- File size validation

### 5. Loading States
- Initial data loading spinner
- Save button disabled during save with spinner
- Delete button disabled during deletion with spinner
- Visual feedback for all async operations

### 6. AuthContext Integration
- Profile updates refresh user data in AuthContext
- Navbar and other components instantly reflect changes
- User session maintained after updates
- Updates both `name` and `avatar` in context

### 7. Discard Changes
- Reloads profile data from backend
- Resets all form fields to original values
- Clears validation errors
- Shows info toast

### 8. Delete Account
- Confirmation dialog before deletion
- Loading state during deletion
- Logs out user after deletion
- Redirects to home page
- Toast notification on completion

---

## Environment Configuration

Ensure the `.env` file is configured with the correct backend URL:
```
VITE_RELIFE_API_BASE_URL=http://localhost:3001
```

In development, you can leave this empty to use Vite's proxy.

---

## Testing Checklist

- [ ] Profile data loads correctly on page visit
- [ ] Form validation works for required fields (name, email)
- [ ] Phone number validation works
- [ ] Profile updates successfully
- [ ] Avatar uploads and displays correctly
- [ ] DOB selection works and saves properly
- [ ] Gender selection works
- [ ] About/bio field saves correctly
- [ ] AuthContext updates after profile save
- [ ] Navbar reflects updated avatar and name
- [ ] Error messages display correctly
- [ ] Loading states work properly
- [ ] Discard changes resets form
- [ ] Delete account works with confirmation
- [ ] Unauthenticated users redirected from edit-profile

---

## API Call Summary

| Component | Endpoint | Method | Purpose | Token Required |
|-----------|----------|--------|---------|----------------|
| EditProfilePage | `/profile/me` | GET | Fetch profile data | Yes |
| EditProfilePage | `/profile/me` | PUT | Update profile | Yes |
| EditProfilePage | `/profile/me` | DELETE | Delete account | Yes |

All API calls are authenticated using JWT token from localStorage via the `apiClient` helper (key: `relife.token`).

---

## Backend Schema Notes

The backend `UserModel` includes:
- `dob`: Date field for date of birth
- `gender`: String field for gender
- `address`: String field used for bio/about information
- `avatar`: Object with `public_id` and `url` properties

The frontend maps:
- `about` state → `address` in backend
- `bDay/bMonth/bYear` → `dob` Date object in backend
- `avatar` string (base64 or URL) → `avatar.url` object in backend

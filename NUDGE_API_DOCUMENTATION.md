# Nudge API Documentation

## Overview

The Nudge API provides functionality for users to create, manage, and send nudges related to events. A nudge is a notification mechanism that allows users to remind others about events with customizable content, timing, and visual elements.

## Base URL
```
http://localhost:3000/api/v3/app
```

## Object Data Model

### Nudge Object Structure
```javascript
{
  type: "nudge",                    // Fixed value indicating this is a nudge
  uid: ObjectId,                    // Unique identifier for the nudge
  title: "String",                  // Title of the nudge
  taggedEvent: ObjectId,            // Reference to the event this nudge is about
  description: "String",            // Detailed description of the nudge
  scheduledTime: Date,              // When the nudge should be sent
  files: {                          // File attachments
    coverImage: "String",           // Cover image URL (Cloudinary)
    icon: "String"                  // Icon image URL (Cloudinary)
  },
  invitationText: "String",         // One-line invitation for minimized view
  creator: "String",                // User who created the nudge
  status: "String",                 // Status: "draft", "scheduled", "sent", "cancelled"
  recipients: [ObjectId],           // Array of user IDs who will receive the nudge
  createdAt: Date,                  // When the nudge was created
  sentAt: Date                      // When the nudge was actually sent (null if not sent)
}
```

## API Endpoints

### 1. Create Nudge

**Endpoint:** `POST /nudges`

**Description:** Creates a new nudge for an event

**Content-Type:** `multipart/form-data`

**Request Body:**
```javascript
{
  title: "String (required)",           // Title of the nudge
  taggedEvent: "String (required)",     // Event ID this nudge is about
  description: "String (required)",     // Nudge description
  scheduledTime: "String (required)",   // ISO 8601 datetime when to send
  invitationText: "String (required)",  // One-line invitation text
  creator: "String (required)",         // Creator/sender of the nudge
  coverImage: "File (required)",        // Cover image file upload
  icon: "File (required)",              // Icon file upload
  recipients: "String (optional)"       // Comma-separated user IDs (JSON array as string)
}
```

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/v3/app/nudges \
  -F "title=Don't Miss Tech Conference 2025!" \
  -F "taggedEvent=66e5c8a1234567890abcdef1" \
  -F "description=Join us for an amazing tech conference with industry leaders" \
  -F "scheduledTime=2025-12-10T09:00:00.000Z" \
  -F "invitationText=🚀 Tech Conference starts soon - Reserve your spot!" \
  -F "creator=user123" \
  -F "coverImage=@cover.jpg" \
  -F "icon=@icon.png" \
  -F "recipients=[\"user456\", \"user789\"]"
```

**Success Response (201):**
```json
{
  "message": "Nudge created successfully",
  "nudgeId": "66e5c8a1234567890abcdef3",
  "nudge": {
    "type": "nudge",
    "uid": "66e5c8a1234567890abcdef3",
    "title": "Don't Miss Tech Conference 2025!",
    "taggedEvent": "66e5c8a1234567890abcdef1",
    "description": "Join us for an amazing tech conference with industry leaders",
    "scheduledTime": "2025-12-10T09:00:00.000Z",
    "files": {
      "coverImage": "https://res.cloudinary.com/example/image/upload/v1234567890/nudges/cover.jpg",
      "icon": "https://res.cloudinary.com/example/image/upload/v1234567890/nudges/icon.png"
    },
    "invitationText": "🚀 Tech Conference starts soon - Reserve your spot!",
    "creator": "user123",
    "status": "scheduled",
    "recipients": ["user456", "user789"],
    "createdAt": "2025-09-15T12:00:00.000Z",
    "sentAt": null
  }
}
```

### 2. Get All Nudges

**Endpoint:** `GET /nudges`

**Description:** Retrieves all nudges

**Query Parameters:** None

**Example Request:**
```bash
curl -X GET http://localhost:3000/api/v3/app/nudges
```

**Success Response (200):**
```json
{
  "message": "All nudges fetched successfully",
  "nudges": [
    {
      "type": "nudge",
      "uid": "66e5c8a1234567890abcdef3",
      "title": "Don't Miss Tech Conference 2025!",
      "taggedEvent": "66e5c8a1234567890abcdef1",
      "status": "scheduled",
      "scheduledTime": "2025-12-10T09:00:00.000Z",
      "invitationText": "🚀 Tech Conference starts soon - Reserve your spot!",
      "creator": "user123"
    }
  ]
}
```

### 3. Get Nudge by ID

**Endpoint:** `GET /nudges?id={nudgeId}`

**Description:** Retrieves a specific nudge by its ID

**Query Parameters:**
- `id` (required): The ObjectId of the nudge

**Example Request:**
```bash
curl -X GET "http://localhost:3000/api/v3/app/nudges?id=66e5c8a1234567890abcdef3"
```

**Success Response (200):**
```json
{
  "message": "Nudge fetched successfully",
  "nudge": {
    "type": "nudge",
    "uid": "66e5c8a1234567890abcdef3",
    "title": "Don't Miss Tech Conference 2025!",
    "taggedEvent": "66e5c8a1234567890abcdef1",
    "description": "Join us for an amazing tech conference with industry leaders",
    "scheduledTime": "2025-12-10T09:00:00.000Z",
    "files": {
      "coverImage": "https://res.cloudinary.com/example/image/upload/v1234567890/nudges/cover.jpg",
      "icon": "https://res.cloudinary.com/example/image/upload/v1234567890/nudges/icon.png"
    },
    "invitationText": "🚀 Tech Conference starts soon - Reserve your spot!",
    "creator": "user123",
    "status": "scheduled",
    "recipients": ["user456", "user789"],
    "createdAt": "2025-09-15T12:00:00.000Z",
    "sentAt": null
  }
}
```

### 4. Get Nudges by Event

**Endpoint:** `GET /nudges?eventId={eventId}`

**Description:** Retrieves all nudges associated with a specific event

**Query Parameters:**
- `eventId` (required): The ObjectId of the tagged event

**Example Request:**
```bash
curl -X GET "http://localhost:3000/api/v3/app/nudges?eventId=66e5c8a1234567890abcdef1"
```

### 5. Get Scheduled Nudges

**Endpoint:** `GET /nudges?type=scheduled&page={page}&limit={limit}`

**Description:** Retrieves scheduled nudges with pagination

**Query Parameters:**
- `type`: "scheduled" (required)
- `page`: Page number (optional, default: 1)
- `limit`: Items per page (optional, default: 5)

**Example Request:**
```bash
curl -X GET "http://localhost:3000/api/v3/app/nudges?type=scheduled&page=1&limit=10"
```

**Success Response (200):**
```json
{
  "message": "Scheduled nudges fetched successfully",
  "page": 1,
  "limit": 10,
  "count": 5,
  "nudges": [...]
}
```

### 6. Update Nudge

**Endpoint:** `PUT /nudges/{nudgeId}`

**Description:** Updates an existing nudge

**Content-Type:** `multipart/form-data`

**URL Parameters:**
- `nudgeId` (required): The ObjectId of the nudge to update

**Request Body:** (All fields optional for partial updates)
```javascript
{
  title: "String (optional)",           // Updated title
  description: "String (optional)",     // Updated description
  scheduledTime: "String (optional)",   // Updated scheduled time
  invitationText: "String (optional)",  // Updated invitation text
  coverImage: "File (optional)",        // New cover image
  icon: "File (optional)",              // New icon
  status: "String (optional)",          // Updated status
  recipients: "String (optional)"       // Updated recipients list
}
```

**Example Request:**
```bash
curl -X PUT http://localhost:3000/api/v3/app/nudges/66e5c8a1234567890abcdef3 \
  -F "title=Updated Nudge Title" \
  -F "scheduledTime=2025-12-12T10:00:00.000Z" \
  -F "status=draft"
```

**Success Response (200):**
```json
{
  "message": "Nudge updated successfully",
  "nudge": {
    "type": "nudge",
    "uid": "66e5c8a1234567890abcdef3",
    "title": "Updated Nudge Title",
    "scheduledTime": "2025-12-12T10:00:00.000Z",
    "status": "draft",
    // ... other fields
  }
}
```

### 7. Delete Nudge

**Endpoint:** `DELETE /nudges/{nudgeId}`

**Description:** Deletes a nudge

**URL Parameters:**
- `nudgeId` (required): The ObjectId of the nudge to delete

**Example Request:**
```bash
curl -X DELETE http://localhost:3000/api/v3/app/nudges/66e5c8a1234567890abcdef3
```

**Success Response (200):**
```json
{
  "message": "Nudge deleted successfully"
}
```

### 8. Send Nudge Now

**Endpoint:** `POST /nudges/{nudgeId}/send`

**Description:** Immediately sends a scheduled nudge

**URL Parameters:**
- `nudgeId` (required): The ObjectId of the nudge to send

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/v3/app/nudges/66e5c8a1234567890abcdef3/send
```

**Success Response (200):**
```json
{
  "message": "Nudge sent successfully",
  "sentAt": "2025-09-15T12:30:00.000Z",
  "recipientCount": 2
}
```

## Error Responses

### Common Error Codes

**400 Bad Request:**
```json
{
  "message": "Error description",
  "error": "Detailed error message"
}
```

**404 Not Found:**
```json
{
  "message": "Nudge not found"
}
```

**500 Internal Server Error:**
```json
{
  "message": "Internal server error",
  "error": "Detailed error message"
}
```

## Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success - Request completed successfully |
| 201 | Created - Nudge created successfully |
| 400 | Bad Request - Invalid request data |
| 404 | Not Found - Nudge not found |
| 500 | Internal Server Error - Server error |

## Nudge Status Values

| Status | Description |
|--------|-------------|
| draft | Nudge is saved but not scheduled |
| scheduled | Nudge is scheduled to be sent |
| sent | Nudge has been sent to recipients |
| cancelled | Nudge was cancelled before sending |

## File Upload Requirements

### Cover Image
- **Format:** JPG, PNG, GIF
- **Max Size:** 10MB
- **Recommended Dimensions:** 1200x630px
- **Purpose:** Main visual for the nudge

### Icon
- **Format:** PNG, SVG, ICO
- **Max Size:** 2MB
- **Recommended Dimensions:** 64x64px or 128x128px
- **Purpose:** Small icon for minimized nudge view

## Implementation Notes

1. **File Storage:** All images are stored in Cloudinary with organized folder structure
2. **Validation:** All required fields must be provided for nudge creation
3. **Security:** Validate file types and sizes to prevent malicious uploads
4. **Performance:** Use pagination for large datasets
5. **Scheduling:** Implement background job processing for scheduled nudges
6. **Event Validation:** Verify that tagged events exist before creating nudges

## Example Complete Workflow

1. **Create Event** (prerequisite)
2. **Create Nudge** → Returns nudge ID
3. **Get Nudge** → Verify creation
4. **Update Nudge** → Modify if needed
5. **Send Nudge** → Send immediately or wait for scheduled time
6. **Delete Nudge** → Clean up if needed

This API structure provides comprehensive nudge management functionality while maintaining consistency with the existing Event API patterns.
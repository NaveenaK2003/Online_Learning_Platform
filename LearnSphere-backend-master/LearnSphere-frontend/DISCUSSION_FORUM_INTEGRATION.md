# Discussion Forum Integration

This document describes the integration of the discussion forum frontend with the backend discussion service.

## Backend Service

The discussion forum backend service runs on port 8083 and provides the following endpoints:

### Discussion Posts
- `POST /api/discussions/creatediscussion/{userId}/{courseId}` - Create a new discussion
- `GET /api/discussions/getall` - Get all discussions
- `GET /api/discussions/getdiscussion/{discussionId}` - Get discussion by ID
- `PUT /api/discussions/updatediscussion/{discussionId}` - Add comment to discussion
- `PUT /api/discussions/addnestedreply/{discussionId}/{parentReplyId}` - Add nested reply
- `PUT /api/discussions/upvotecount/{discussionId}` - Upvote discussion
- `DELETE /api/discussions/deletediscussion/{discussionId}` - Delete discussion

### Flags
- `POST /api/flags/flag/{userId}/{courseId}/{discussionId}` - Create a flag
- `GET /api/flags/getAll` - Get all flags
- `GET /api/flags/discussion/{discussionId}` - Get flags by discussion ID
- `GET /api/flags/admin/flagged-discussions/{userId}` - Get flagged discussions by user

## Frontend Integration

### API Service (`src/services/discussionApi.jsx`)
- `discussionApiService` - Handles all discussion post operations
- `flagApiService` - Handles all flag operations
- Uses axios for HTTP requests with proper error handling

### Custom Hook (`src/hooks/useDiscussionApi.jsx`)
- `useDiscussionApi` - Manages discussion state and API calls
- Provides loading states, error handling, and toast notifications
- Automatically fetches discussions on mount

### Updated Components

#### Forum Component (`src/forum/Forum.jsx`)
- Integrated with backend API
- Supports course-specific discussions
- Real-time updates with loading states
- Error handling and user feedback

#### ThreadList Component (`src/forum/ThreadList.jsx`)
- Displays discussions from backend
- Supports delete functionality for user's own posts
- Shows uploaded content (images, PDFs, links)
- Integrates with reply and flag systems

#### ReplySystem Component (`src/forum/ReplySystem.jsx`)
- Handles upvoting discussions
- Supports nested replies
- Real-time updates with backend
- Proper error handling

#### ReportFlag Component (`src/forum/ReportFlag.jsx`)
- Creates flags for inappropriate content
- Supports custom flag reasons
- Prevents duplicate flagging
- User feedback with toast notifications

#### Admin Flagged Reports (`src/admin/pages/Flagged.jsx`)
- Displays all flagged discussions
- Groups by course
- Supports content removal and user blocking
- Real-time data from backend

## Data Flow

1. **Discussion Creation**: User creates post → Frontend validates → Backend stores → UI updates
2. **Replies**: User adds reply → Backend updates discussion → UI reflects changes
3. **Upvotes**: User upvotes → Backend increments count → UI updates
4. **Flagging**: User flags post → Backend creates flag → Admin can review
5. **Admin Review**: Admin views flagged posts → Can remove content or block users

## Features

### User Features
- Create discussion posts with rich content
- Upload images, PDFs, and reference links
- Add tags to categorize discussions
- Reply to posts with nested replies
- Upvote helpful discussions
- Flag inappropriate content
- Search and filter discussions

### Admin Features
- View all flagged discussions
- Group flags by course
- Remove inappropriate content
- Block problematic users
- Monitor flag patterns

## Error Handling

- Network errors are caught and displayed to users
- Loading states provide feedback during operations
- Toast notifications for success/error feedback
- Graceful degradation when backend is unavailable

## Security

- User authentication required for posting
- Users can only delete their own posts
- Flagging requires valid user session
- Admin access controlled by role-based routing

## Usage

1. Start the discussion service backend on port 8083
2. Ensure the frontend is configured to connect to the correct backend URL
3. Users can access discussions through the dashboard or course pages
4. Admins can review flagged content through the admin panel

## Configuration

The backend URL is configured in `src/services/discussionApi.jsx`:
```javascript
const DISCUSSION_API_BASE_URL = 'http://localhost:8083/api';
```

Update this URL if the backend is deployed to a different location. 
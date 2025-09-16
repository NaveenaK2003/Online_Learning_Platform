# Course Creation System Guide

## Overview
The LearnSphere course creation system provides a comprehensive interface for instructors to create and edit courses with multiple content types, advanced features, and real-time validation.

## Features

### ✅ Core Features
- **Multi-content support**: Video, PDF, Quiz, Assignment, Coding Exercise
- **Auto-calculated duration**: Automatically calculates total course hours from video durations
- **Real-time validation**: Comprehensive form validation with helpful error messages
- **Progress tracking**: Visual progress indicator showing form completion
- **Auto-save**: Automatically saves draft every 30 seconds
- **Keyboard shortcuts**: Ctrl+S or Cmd+S to save quickly
- **Edit mode**: Full support for editing existing courses

### ✅ Content Types
1. **Video Content**
   - File upload support
   - Duration input (multiple formats: "12:30", "12 minutes", "1h 30m")
   - Preview option for non-enrolled students

2. **PDF Content**
   - File upload support
   - File size tracking
   - Preview option for non-enrolled students

3. **Quiz Content**
   - Built-in quiz builder
   - Multiple question types
   - Automatic scoring

4. **Assignment Content**
   - File upload support
   - Due date/duration tracking
   - Points system

5. **Coding Exercise**
   - Code editor integration
   - Test cases support
   - Multiple programming languages

## How to Use

### 1. Access the Course Creation Form
Navigate to `/instructor/course-adding` to create a new course, or `/instructor/course-adding/:courseId` to edit an existing course.

### 2. Fill Basic Information
- **Course Name**: Required field
- **Level**: Beginner, Intermediate, or Advanced
- **Language**: Course instruction language
- **Price**: Course price in INR
- **Total Hours**: Auto-calculated or manually entered
- **Course Features**: Certification, PDF materials, Tests

### 3. Add Course Description
- **Skills**: Comma-separated list of skills students will learn
- **Complete Description**: Detailed course description

### 4. Add Learning Outcomes
- Click "Add Outcome" to add multiple learning objectives
- Each outcome should describe what students will learn

### 5. Create Course Sessions
- Click "Add Session" to create course modules
- Each session can contain multiple content items
- Add session title and description

### 6. Add Content Items
- Choose content type: Video, PDF, Quiz, Assignment, or Coding Exercise
- Configure type-specific settings
- Use built-in builders for quizzes, assignments, and coding exercises

### 7. Save Your Course
- Click "Save Course" or use Ctrl+S keyboard shortcut
- Course is automatically saved to localStorage
- Success message confirms save

## Keyboard Shortcuts

- **Ctrl+S / Cmd+S**: Save course
- **Ctrl+Enter / Cmd+Enter**: Save course

## Validation Rules

### Required Fields
- Course name
- Course level
- Language
- Price (must be > 0)
- At least one skill
- Course description
- At least one learning outcome
- At least one session
- Each session must have at least one content item

### Feature Validation
- If PDF materials enabled, must have at least one PDF content
- If tests enabled, must have at least one quiz
- Number of tests must match actual quiz count

## File Upload Support

### Supported Formats
- **Videos**: All video formats (mp4, avi, mov, etc.)
- **Images**: jpg, jpeg, png, gif, webp
- **PDFs**: .pdf files
- **Assignments**: .pdf, .doc, .docx, .txt

### File Size Limits
- Videos: Up to 500MB
- Images: Up to 10MB
- PDFs: Up to 50MB
- Assignments: Up to 25MB

## Advanced Features

### Auto-Save
- Automatically saves draft every 30 seconds
- Saves to localStorage for recovery
- Works only for new courses (not editing)

### Progress Tracking
- Visual progress bar shows completion percentage
- Updates in real-time as you fill the form
- Helps ensure all required fields are completed

### Content Preview
- Enable preview for videos and PDFs
- Allows non-enrolled students to see sample content
- Helps with course marketing

### Duration Parsing
Supports multiple duration formats:
- "12:30" (minutes:seconds)
- "12 minutes" or "12 mins"
- "1h 30m" (hours and minutes)
- "90 minutes"

## Troubleshooting

### Common Issues

1. **Form won't save**
   - Check for validation errors (red borders)
   - Ensure all required fields are filled
   - Try refreshing the page

2. **File upload issues**
   - Check file size limits
   - Ensure file format is supported
   - Try a different browser

3. **Content not appearing**
   - Check if content type is selected
   - Ensure content has a title
   - Verify file upload completed

### Error Messages

- **"Course name is required"**: Fill in the course name field
- **"At least one skill is required"**: Add skills in the skills field
- **"You must add at least one PDF content"**: Add PDF content or disable PDF materials
- **"You must add at least one quiz"**: Add quiz content or disable tests

## Best Practices

1. **Start with basic information** before adding content
2. **Use descriptive session titles** for better organization
3. **Add preview content** to attract students
4. **Test your course** before publishing
5. **Save frequently** using Ctrl+S
6. **Use the progress indicator** to ensure completion

## Technical Details

### Storage
- Courses are saved to localStorage as "instructorCourses"
- Draft courses are saved as "editingCourse"
- Data persists across browser sessions

### Performance
- Auto-save runs every 30 seconds
- Progress calculation updates on every form change
- File uploads are handled asynchronously

### Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Requires JavaScript enabled
- File upload support required

## Support

For technical issues or questions about the course creation system, please contact the development team or check the console for error messages. 
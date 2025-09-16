package com.learnsphere.course.service.impl;

import com.learnsphere.course.entity.Content;
import com.learnsphere.course.entity.Course;
import com.learnsphere.course.entity.CourseSession;
import com.learnsphere.course.entity.QuizConfig;
import com.learnsphere.course.entity.QuizQuestion;

import com.learnsphere.course.repository.CourseRepository;
import com.learnsphere.course.repository.QuizRepository;
import com.learnsphere.course.service.QuizService;
import com.learnsphere.course.util.CourseNotFoundException;
import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class QuizServiceImpl implements QuizService {
    private final QuizRepository quizRepository;
    private final CourseRepository courseRepository;

    @Autowired
    public QuizServiceImpl(QuizRepository quizRepository, CourseRepository courseRepository) {
        this.quizRepository = quizRepository;
        this.courseRepository = courseRepository;
    }
    @Override
    public QuizConfig createQuiz(QuizConfig quizConfig) {
        // Generate an ID if not provided
        if (quizConfig.getId() == null || quizConfig.getId().isEmpty()) {
            quizConfig.setId(new ObjectId().toString());
        }

        // Generate a topic if not provided
        if (quizConfig.getTopic() == null || quizConfig.getTopic().isEmpty()) {
            quizConfig.setTopic("Quiz " + quizConfig.getId().substring(0, 8));
        }

        // Initialize questions list if null
        if (quizConfig.getQuestions() == null) {
            quizConfig.setQuestions(new ArrayList<>());
        }

        // Save to repository
        return quizRepository.save(quizConfig);
    }
    
    // Helper method to create a quiz with specific parameters
    public QuizConfig createQuiz(String courseId, String topic, List<QuizQuestion> questions) {
        // Generate a unique ID for the quiz
        String quizId = new ObjectId().toString();

        // Create a new QuizConfig object
        QuizConfig quizConfig = new QuizConfig();
        quizConfig.setId(quizId);
        quizConfig.setTopic(topic);
        quizConfig.setCourseId(courseId);

        // Initialize the questions list if it's null
        if (questions == null) {
            questions = new ArrayList<>();
        }

        quizConfig.setQuestions(questions);

        // Save the quiz to the repository
        return quizRepository.save(quizConfig);
    }
    
    @Override
    public QuizConfig createQuizForCourse(String courseId, QuizConfig quizConfig) {
        // Set the courseId
        quizConfig.setCourseId(courseId);

        // Use the createQuiz method to handle the rest
        return createQuiz(quizConfig);
    }
    @Override
    public QuizConfig getQuizById(String quizId) {
        // Find quiz directly from repository by ID
        Optional<QuizConfig> quizOpt = quizRepository.findById(quizId);

        if (quizOpt.isPresent()) {
            return quizOpt.get();
        }

        // If not found in repository, try the old way (for backward compatibility)
        List<Course> courses = courseRepository.findAll();

        for (Course course : courses) {
            if (course.getCourseSession() != null) {
                for (CourseSession session : course.getCourseSession()) {
                    if (session.getContent() != null) {
                        for (Content content : session.getContent()) {
                            if ("quiz".equals(content.getType()) &&
                                content.getQuizConfig() != null &&
                                content.getId().equals(quizId)) {
                                return content.getQuizConfig();
                            }
                        }
                    }
                }
            }
        }

        throw new CourseNotFoundException("Quiz not found with id: " + quizId);
    }
    @Override
    public List<QuizConfig> getQuizzesByCourseId(String courseId) {
        // First try to find quizzes directly from repository by courseId
        List<QuizConfig> quizzes = quizRepository.findByCourseId(courseId);

        // If quizzes found in repository, return them
        if (!quizzes.isEmpty()) {
            return quizzes;
        }

        // If no quizzes found in repository, try the old way (for backward compatibility)
        Optional<Course> courseOptional = courseRepository.findById(courseId);
        if (!courseOptional.isPresent()) {
            throw new CourseNotFoundException("Course not found with id: " + courseId);
        }

        Course course = courseOptional.get();
        quizzes = new ArrayList<>();

        if (course.getCourseSession() != null) {
            for (CourseSession session : course.getCourseSession()) {
                if (session.getContent() != null) {
                    for (Content content : session.getContent()) {
                        if ("quiz".equals(content.getType()) && content.getQuizConfig() != null) {
                            // Add courseId to the quiz config before adding to list
                            QuizConfig quizConfig = content.getQuizConfig();
                            quizConfig.setCourseId(courseId);
                            quizzes.add(quizConfig);
                        }
                    }
                }
            }
        }

        return quizzes;
    }
    @Override
    public QuizConfig updateQuiz(String quizId, QuizConfig updatedQuiz) {
        // First, try to update the quiz in the repository
        Optional<QuizConfig> existingQuizOpt = quizRepository.findById(quizId);
        if (existingQuizOpt.isPresent()) {
            QuizConfig existingQuiz = existingQuizOpt.get();
            
            // Update fields
            existingQuiz.setTopic(updatedQuiz.getTopic());
            existingQuiz.setQuestions(updatedQuiz.getQuestions());
            
            // Save and return
            return quizRepository.save(existingQuiz);
        }

        // If not found in the repository, try to update it in the course (for backward compatibility)
        List<Course> courses = courseRepository.findAll();
        for (Course course : courses) {
            if (course.getCourseSession() != null) {
                for (CourseSession session : course.getCourseSession()) {
                    if (session.getContent() != null) {
                        for (Content content : session.getContent()) {
                            if ("quiz".equals(content.getType()) &&
                                content.getQuizConfig() != null &&
                                content.getId().equals(quizId)) {
                                // Update the quiz config
                                content.setQuizConfig(updatedQuiz);
                                courseRepository.save(course);
                                return updatedQuiz;
                            }
                        }
                    }
                }
            }
        }

        // If the quiz doesn't exist, create a new one
        return quizRepository.save(updatedQuiz);
    }
    @Override
    public void deleteQuiz(String quizId) {
        // First, try to delete the quiz from the repository
        if (quizRepository.existsById(quizId)) {
            quizRepository.deleteById(quizId);
            return;
        }

        // If not found in the repository, try to delete it from the course (for backward compatibility)
        List<Course> courses = courseRepository.findAll();

        for (Course course : courses) {
            if (course.getCourseSession() != null) {
                for (CourseSession session : course.getCourseSession()) {
                    if (session.getContent() != null) {
                        for (Content content : session.getContent()) {
                            if ("quiz".equals(content.getType()) &&
                                content.getQuizConfig() != null &&
                                content.getId().equals(quizId)) {
                                // Remove the quiz config
                                content.setQuizConfig(null);
                                content.setType("text"); // Change type to text or another appropriate type
                                courseRepository.save(course);
                                return;
                            }
                        }
                    }
                }
            }
        }

        throw new CourseNotFoundException("Quiz not found with id: " + quizId);
    }
    @Override
    public QuizConfig addQuestionToQuiz(String quizId, QuizQuestion question) {
        // First, try to add the question to the quiz in the repository
        Optional<QuizConfig> quizOpt = quizRepository.findById(quizId);
        if (quizOpt.isPresent()) {
            QuizConfig quiz = quizOpt.get();
            
            // Add the question to the list
            List<QuizQuestion> questions = quiz.getQuestions();
            if (questions == null) {
                questions = new ArrayList<>();
                quiz.setQuestions(questions);
            }
            questions.add(question);
            
            // Save and return
            return quizRepository.save(quiz);
        }

        // If not found in the repository, try to add the question to the quiz in the course (for backward compatibility)
        List<Course> courses = courseRepository.findAll();
        for (Course course : courses) {
            if (course.getCourseSession() != null) {
                for (CourseSession session : course.getCourseSession()) {
                    if (session.getContent() != null) {
                        for (Content content : session.getContent()) {
                            if ("quiz".equals(content.getType()) &&
                                content.getQuizConfig() != null &&
                                content.getId().equals(quizId)) {
                                // Add the question to the quiz
                                QuizConfig quizConfig = content.getQuizConfig();
                                if (quizConfig.getQuestions() == null) {
                                    quizConfig.setQuestions(new ArrayList<>());
                                }
                                quizConfig.getQuestions().add(question);
                                courseRepository.save(course);
                                return quizConfig;
                            }
                        }
                    }
                }
            }
        }

        throw new CourseNotFoundException("Quiz not found with id: " + quizId);
    }
    @Override
    public QuizConfig updateQuizQuestion(String quizId, int questionIndex, QuizQuestion updatedQuestion) {
        // First, try to update the question in the quiz in the repository
        Optional<QuizConfig> quizOpt = quizRepository.findById(quizId);
        if (quizOpt.isPresent()) {
            QuizConfig quiz = quizOpt.get();
            
            // Update the question at the specified index
            List<QuizQuestion> questions = quiz.getQuestions();
            if (questions != null && questionIndex >= 0 && questionIndex < questions.size()) {
                questions.set(questionIndex, updatedQuestion);
                
                // Save and return
                return quizRepository.save(quiz);
            } else {
                throw new IndexOutOfBoundsException("Question index out of bounds");
            }
        }

        // If not found in the repository, try to update the question in the quiz in the course (for backward compatibility)
        List<Course> courses = courseRepository.findAll();
        for (Course course : courses) {
            if (course.getCourseSession() != null) {
                for (CourseSession session : course.getCourseSession()) {
                    if (session.getContent() != null) {
                        for (Content content : session.getContent()) {
                            if ("quiz".equals(content.getType()) &&
                                content.getQuizConfig() != null &&
                                content.getId().equals(quizId)) {
                                // Update the question in the quiz
                                QuizConfig quizConfig = content.getQuizConfig();
                                if (quizConfig.getQuestions() == null ||
                                    questionIndex < 0 ||
                                    questionIndex >= quizConfig.getQuestions().size()) {
                                    throw new IndexOutOfBoundsException("Question index out of bounds");
                                }
                                quizConfig.getQuestions().set(questionIndex, updatedQuestion);
                                courseRepository.save(course);
                                return quizConfig;
                            }
                        }
                    }
                }
            }
        }

        throw new CourseNotFoundException("Quiz not found with id: " + quizId);
    }
    @Override
    public QuizConfig removeQuestionFromQuiz(String quizId, int questionIndex) {
        // First, try to remove the question from the quiz in the repository
        Optional<QuizConfig> quizOpt = quizRepository.findById(quizId);
        if (quizOpt.isPresent()) {
            QuizConfig quiz = quizOpt.get();
            
            // Remove the question at the specified index
            List<QuizQuestion> questions = quiz.getQuestions();
            if (questions != null && questionIndex >= 0 && questionIndex < questions.size()) {
                questions.remove(questionIndex);
                
                // Save and return
                return quizRepository.save(quiz);
            } else {
                throw new IndexOutOfBoundsException("Question index out of bounds");
            }
        }

        // If not found in the repository, try to remove the question from the quiz in the course (for backward compatibility)
        List<Course> courses = courseRepository.findAll();
        for (Course course : courses) {
            if (course.getCourseSession() != null) {
                for (CourseSession session : course.getCourseSession()) {
                    if (session.getContent() != null) {
                        for (Content content : session.getContent()) {
                            if ("quiz".equals(content.getType()) &&
                                content.getQuizConfig() != null &&
                                content.getId().equals(quizId)) {
                                // Remove the question from the quiz
                                QuizConfig quizConfig = content.getQuizConfig();
                                if (quizConfig.getQuestions() == null ||
                                    questionIndex < 0 ||
                                    questionIndex >= quizConfig.getQuestions().size()) {
                                    throw new IndexOutOfBoundsException("Question index out of bounds");
                                }
                                quizConfig.getQuestions().remove(questionIndex);
                                courseRepository.save(course);
                                return quizConfig;
                            }
                        }
                    }
                }
            }
        }

        throw new CourseNotFoundException("Quiz not found with id: " + quizId);
    }
}
package com.szakdolgozat.scheduler.timetable.service;

import com.szakdolgozat.scheduler.timetable.domain.*;
import com.szakdolgozat.scheduler.config.SolverRunner;
import org.optaplanner.core.api.score.ScoreManager;
import org.optaplanner.core.api.score.buildin.hardsoft.HardSoftScore;
import org.optaplanner.core.api.solver.event.BestSolutionChangedEvent;
import org.optaplanner.core.config.solver.SolverConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.*;

@Service
public class TimeTableService {

    private static final Logger log = LoggerFactory.getLogger(TimeTableService.class);

    private final SolverConfig solverConfig;
    private final SolverRunner runner;
    private final ScoreManager<TimeTable, HardSoftScore> scoreManager;

    public TimeTableService(
            @Qualifier("timeTableSolverConfig") SolverConfig solverConfig,
            SolverRunner runner,
            @Qualifier("timeTableScoreManager") ScoreManager<TimeTable, HardSoftScore> scoreManager) {
        this.solverConfig = solverConfig;
        this.runner = runner;
        this.scoreManager = scoreManager;
    }

    private record SlotKey(DayOfWeek day, LocalTime start, LocalTime end) {
        SlotKey(TimeSlot slot) {
            this(slot.getDayOfWeek(), slot.getStartTime(), slot.getEndTime());
        }
    }

    private void resolveAssignments(TimeTable problem) {
        Map<String, Room> rooms = new HashMap<>();
        Map<SlotKey, TimeSlot> slots = new HashMap<>();
        for (Room room : problem.getRoomList()) {
            if (rooms.putIfAbsent(room.getRoomName(), room) != null) {
                throw new IllegalArgumentException("Duplicate room: " + room.getRoomName());
            }
        }
        for (TimeSlot slot : problem.getTimeSlotList()) {
            if (slots.putIfAbsent(new SlotKey(slot), slot) != null) {
                throw new IllegalArgumentException("Duplicate time slot: " + slot);
            }
        }
        for (Lesson lesson : problem.getLessonList()) {
            if (lesson.getRoom() != null) {
                Room room = rooms.get(lesson.getRoom().getRoomName());
                if (room == null) throw new IllegalArgumentException("Unknown room for lesson " + lesson.getId());
                lesson.setRoom(room);
            }
            if (lesson.getTimeSlot() != null) {
                TimeSlot slot = slots.get(new SlotKey(lesson.getTimeSlot()));
                if (slot == null) throw new IllegalArgumentException("Unknown time slot for lesson " + lesson.getId());
                lesson.setTimeSlot(slot);
            }
        }
    }

    public TimeTable solve(TimeTable problem) {
        return solve(problem, 30);
    }

    public TimeTable solve(TimeTable problem, int timeLimit) {
        resolveAssignments(problem);
        return runner.solve(SolverRunner.<TimeTable>build(solverConfig, timeLimit), problem);
    }

    public TimeTableSolutionWithIterations solveWithIterations(TimeTable problem) {
        return solveWithIterations(problem, 30);
    }

    public TimeTableSolutionWithIterations solveWithIterations(TimeTable problem, int timeLimit) {
        resolveAssignments(problem);
        return runner.collect(SolverRunner.build(solverConfig, timeLimit), problem, this::snapshot,
                TimeTableSolutionWithIterations::new);
    }

    public void solveWithStream(TimeTable problem, int timeLimit, SseEmitter emitter) {
        resolveAssignments(problem);
        runner.stream(SolverRunner.build(solverConfig, timeLimit), problem, this::snapshot,
                TimeTableSolutionWithIterations::new, emitter);
    }

    private TimeTableIteration snapshot(int number, BestSolutionChangedEvent<TimeTable> event) {
        TimeTable solution = deepCopyTimeTable(event.getNewBestSolution());
        return new TimeTableIteration(number, event.getTimeMillisSpent(), solution.getScore(), solution,
                null, extractConstraintScores(solution));
    }

    private Map<String, String> extractConstraintScores(TimeTable solution) {
        Map<String, String> result = new LinkedHashMap<>();
        try {
            scoreManager.explainScore(solution).getConstraintMatchTotalMap()
                    .forEach((constraintId, matchTotal) -> {
                        String name = constraintId.contains("/") ? constraintId.substring(constraintId.lastIndexOf('/') + 1) : constraintId;
                        result.put(name, matchTotal.getScore().toString());
                    });
        } catch (Exception e) {
            log.debug("Could not explain score: {}", e.getMessage());
        }
        return result;
    }

    TimeTable deepCopyTimeTable(TimeTable original) {
        TimeTable copy = new TimeTable(
            new ArrayList<>(original.getTimeSlotList()),
            new ArrayList<>(original.getRoomList()),
            new ArrayList<>()
        );

        for (Lesson lesson : original.getLessonList()) {
            Lesson lessonCopy = new Lesson(
                lesson.getId(),
                lesson.getSubject(),
                lesson.getTeacher(),
                lesson.getStudentGroup()
            );
            lessonCopy.setTimeSlot(lesson.getTimeSlot());
            lessonCopy.setRoom(lesson.getRoom());
            copy.getLessonList().add(lessonCopy);
        }

        copy.setScore(original.getScore());
        return copy;
    }

    public TimeTable generateDemoData(int numLessons, int numRooms) {
        if (numLessons <= 0) numLessons = 20;
        if (numRooms <= 0) numRooms = 3;

        List<TimeSlot> timeSlotList = new ArrayList<>(10);
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(8, 30), LocalTime.of(9, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(9, 30), LocalTime.of(10, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(10, 30), LocalTime.of(11, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(13, 30), LocalTime.of(14, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(14, 30), LocalTime.of(15, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(8, 30), LocalTime.of(9, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(9, 30), LocalTime.of(10, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(10, 30), LocalTime.of(11, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(13, 30), LocalTime.of(14, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(14, 30), LocalTime.of(15, 30)));

        List<Room> roomList = new ArrayList<>(numRooms);
        for (int i = 0; i < numRooms; i++) {
            roomList.add(new Room("Room " + (char) ('A' + i)));
        }

        String[] subjects = {"Math", "Physics", "Chemistry", "Biology", "History", "English", "Spanish", "French", "Geography", "Art"};
        String[] teachers = {"A. Turing", "M. Curie", "C. Darwin", "I. Jones", "P. Cruz"};
        String[] groups = {"9th grade", "10th grade", "11th grade"};

        List<Lesson> lessonList = new ArrayList<>();
        for (long id = 0; id < numLessons; id++) {
            lessonList.add(new Lesson(id,
                    subjects[(int) (id % subjects.length)],
                    teachers[(int) (id % teachers.length)],
                    groups[(int) (id % groups.length)]));
        }

        return new TimeTable(timeSlotList, roomList, lessonList);
    }

    public TimeTable generateDemoData() {
        List<TimeSlot> timeSlotList = new ArrayList<>(10);
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(8, 30), LocalTime.of(9, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(9, 30), LocalTime.of(10, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(10, 30), LocalTime.of(11, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(13, 30), LocalTime.of(14, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.MONDAY, LocalTime.of(14, 30), LocalTime.of(15, 30)));

        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(8, 30), LocalTime.of(9, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(9, 30), LocalTime.of(10, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(10, 30), LocalTime.of(11, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(13, 30), LocalTime.of(14, 30)));
        timeSlotList.add(new TimeSlot(DayOfWeek.TUESDAY, LocalTime.of(14, 30), LocalTime.of(15, 30)));

        List<Room> roomList = new ArrayList<>(3);
        roomList.add(new Room("Room A"));
        roomList.add(new Room("Room B"));
        roomList.add(new Room("Room C"));

        List<Lesson> lessonList = new ArrayList<>();
        long id = 0;
        lessonList.add(new Lesson(id++, "Math", "A. Turing", "9th grade"));
        lessonList.add(new Lesson(id++, "Math", "A. Turing", "9th grade"));
        lessonList.add(new Lesson(id++, "Physics", "M. Curie", "9th grade"));
        lessonList.add(new Lesson(id++, "Chemistry", "M. Curie", "9th grade"));
        lessonList.add(new Lesson(id++, "Biology", "C. Darwin", "9th grade"));
        lessonList.add(new Lesson(id++, "History", "I. Jones", "9th grade"));
        lessonList.add(new Lesson(id++, "English", "I. Jones", "9th grade"));
        lessonList.add(new Lesson(id++, "English", "I. Jones", "9th grade"));
        lessonList.add(new Lesson(id++, "Spanish", "P. Cruz", "9th grade"));
        lessonList.add(new Lesson(id++, "Spanish", "P. Cruz", "9th grade"));

        lessonList.add(new Lesson(id++, "Math", "A. Turing", "10th grade"));
        lessonList.add(new Lesson(id++, "Math", "A. Turing", "10th grade"));
        lessonList.add(new Lesson(id++, "Math", "A. Turing", "10th grade"));
        lessonList.add(new Lesson(id++, "Physics", "M. Curie", "10th grade"));
        lessonList.add(new Lesson(id++, "Chemistry", "M. Curie", "10th grade"));
        lessonList.add(new Lesson(id++, "French", "M. Curie", "10th grade"));
        lessonList.add(new Lesson(id++, "Geography", "C. Darwin", "10th grade"));
        lessonList.add(new Lesson(id++, "History", "I. Jones", "10th grade"));
        lessonList.add(new Lesson(id++, "English", "P. Cruz", "10th grade"));
        lessonList.add(new Lesson(id++, "Spanish", "P. Cruz", "10th grade"));

        return new TimeTable(timeSlotList, roomList, lessonList);
    }
}

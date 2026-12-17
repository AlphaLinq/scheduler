package com.szakdolgozat.scheduler.timetable.solver;

import com.szakdolgozat.scheduler.timetable.domain.Lesson;
import org.optaplanner.core.api.score.buildin.hardsoft.HardSoftScore;
import org.optaplanner.core.api.score.stream.Constraint;
import org.optaplanner.core.api.score.stream.ConstraintFactory;
import org.optaplanner.core.api.score.stream.ConstraintProvider;
import org.optaplanner.core.api.score.stream.Joiners;

import java.time.Duration;
import java.util.Objects;

public class TimeTableConstraintProvider implements ConstraintProvider {

    @Override
    public Constraint[] defineConstraints(ConstraintFactory constraintFactory) {
        return new Constraint[] {
                // Hard constraints
                roomConflict(constraintFactory),
                teacherConflict(constraintFactory),
                studentGroupConflict(constraintFactory),
                // Soft constraints
                teacherRoomStability(constraintFactory),
                teacherTimeEfficiency(constraintFactory),
                studentGroupTimeEfficiency(constraintFactory)
        };
    }

    private Constraint roomConflict(ConstraintFactory constraintFactory) {
        return constraintFactory.forEachUniquePair(Lesson.class,
                        Joiners.equal(lesson -> lesson.getRoom().getRoomName()),
                        Joiners.equal(lesson -> lesson.getTimeSlot().getDayOfWeek()))
                .filter(this::overlap)
                .penalize(HardSoftScore.ONE_HARD)
                .asConstraint("Room conflict");
    }

    private Constraint teacherConflict(ConstraintFactory constraintFactory) {
        return constraintFactory.forEachUniquePair(Lesson.class,
                        Joiners.equal(Lesson::getTeacher),
                        Joiners.equal(lesson -> lesson.getTimeSlot().getDayOfWeek()))
                .filter(this::overlap)
                .penalize(HardSoftScore.ONE_HARD)
                .asConstraint("Teacher conflict");
    }

    private Constraint studentGroupConflict(ConstraintFactory constraintFactory) {
        return constraintFactory.forEachUniquePair(Lesson.class,
                        Joiners.equal(Lesson::getStudentGroup),
                        Joiners.equal(lesson -> lesson.getTimeSlot().getDayOfWeek()))
                .filter(this::overlap)
                .penalize(HardSoftScore.ONE_HARD)
                .asConstraint("Student group conflict");
    }

    private boolean overlap(Lesson first, Lesson second) {
        var a = first.getTimeSlot();
        var b = second.getTimeSlot();
        return a.getStartTime().isBefore(b.getEndTime()) && b.getStartTime().isBefore(a.getEndTime());
    }

    // Soft constraint: A teacher prefers to teach in a single room as much as possible.
    private Constraint teacherRoomStability(ConstraintFactory constraintFactory) {
        return constraintFactory
                .forEach(Lesson.class)
                .join(Lesson.class,
                        Joiners.equal(Lesson::getTeacher),
                        Joiners.lessThan(Lesson::getId))
                .filter((first, second) -> !Objects.equals(first.getRoom().getRoomName(), second.getRoom().getRoomName()))
                .penalize(HardSoftScore.ONE_SOFT)
                .asConstraint("Teacher room stability");
    }

    // Soft constraint: A teacher prefers to have consecutive lessons (no gaps).
    private Constraint teacherTimeEfficiency(ConstraintFactory constraintFactory) {
        return constraintFactory
                .forEach(Lesson.class)
                .join(Lesson.class,
                        Joiners.equal(Lesson::getTeacher),
                        Joiners.equal((lesson) -> lesson.getTimeSlot().getDayOfWeek()))
                .filter(this::shortBreak)
                .reward(HardSoftScore.ONE_SOFT)
                .asConstraint("Teacher time efficiency");
    }

    // Soft constraint: A student group prefers to have consecutive lessons (no gaps).
    private Constraint studentGroupTimeEfficiency(ConstraintFactory constraintFactory) {
        return constraintFactory
                .forEach(Lesson.class)
                .join(Lesson.class,
                        Joiners.equal(Lesson::getStudentGroup),
                        Joiners.equal((lesson) -> lesson.getTimeSlot().getDayOfWeek()))
                .filter(this::shortBreak)
                .reward(HardSoftScore.ONE_SOFT)
                .asConstraint("Student group time efficiency");
    }
    private boolean shortBreak(Lesson first, Lesson second) {
        Duration gap = Duration.between(first.getTimeSlot().getEndTime(), second.getTimeSlot().getStartTime());
        return first != second && !gap.isNegative() && gap.compareTo(Duration.ofMinutes(30)) <= 0;
    }
}

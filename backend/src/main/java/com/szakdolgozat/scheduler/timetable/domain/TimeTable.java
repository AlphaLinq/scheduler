package com.szakdolgozat.scheduler.timetable.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.optaplanner.core.api.domain.solution.PlanningEntityCollectionProperty;
import org.optaplanner.core.api.domain.solution.PlanningScore;
import org.optaplanner.core.api.domain.solution.PlanningSolution;
import org.optaplanner.core.api.domain.solution.ProblemFactCollectionProperty;
import org.optaplanner.core.api.domain.valuerange.ValueRangeProvider;
import org.optaplanner.core.api.score.buildin.hardsoft.HardSoftScore;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;

//Ebben az osztályban minden input és output data szerepel
@PlanningSolution
public class TimeTable {

    //Problem facts, nem változnak a megoldási folyamat közben
    @Getter
    @ValueRangeProvider
    @ProblemFactCollectionProperty
    @NotEmpty
    @Valid
    @Size(max = 100)
    private List<@NotNull TimeSlot> timeSlotList;

    @Getter
    @ValueRangeProvider
    @ProblemFactCollectionProperty
    @NotEmpty
    @Valid
    @Size(max = 50)
    private List<@NotNull Room> roomList;

    /*
        Planning entity, megváltozik megoldás közben
        Timeslot és room mezők értékei általában null -> planning variables
        Többi mező mint subject, teacher, studentGroup rendelkeznek értékkel -> problem properties

        Output solution: lessonList, score

     */
    @Getter
    @PlanningEntityCollectionProperty
    @NotEmpty
    @Valid
    @Size(max = 200)
    private List<@NotNull Lesson> lessonList;

    @Getter
    @Setter
    @PlanningScore
    private HardSoftScore score;
    //pl: 0hard/-5soft

    public TimeTable() {
    }

    public TimeTable(List<TimeSlot> timeSlotList, List<Room> roomList, List<Lesson> lessonList) {
        this.timeSlotList = timeSlotList;
        this.roomList = roomList;
        this.lessonList = lessonList;
    }

    @JsonIgnore
    @AssertTrue(message = "lesson IDs must be unique")
    public boolean isLessonIdsUnique() {
        if (lessonList == null) return true;
        var ids = new HashSet<Long>();
        return lessonList.stream().filter(Objects::nonNull).map(Lesson::getId)
                .filter(Objects::nonNull).allMatch(ids::add);
    }
}

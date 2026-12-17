package com.szakdolgozat.scheduler.vehiclerouting.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;
import org.optaplanner.core.api.domain.entity.PlanningEntity;
import org.optaplanner.core.api.domain.lookup.PlanningId;
import org.optaplanner.core.api.domain.variable.PlanningListVariable;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@PlanningEntity
public class Vehicle {

    @PlanningId
    @NotNull
    private Long id;

    @NotBlank
    private String name;
    @Positive
    private int capacity;
    @NotNull
    @Valid
    private Location depot;

    @JsonIgnore
    @PlanningListVariable(valueRangeProviderRefs = "customerRange")
    private List<Customer> stops = new ArrayList<>();

    public int getRouteDistanceTenths() {
        Location previous = depot;
        double distance = 0;
        for (Customer stop : stops) {
            distance += previous.getDistanceTo(stop.getLocation());
            previous = stop.getLocation();
        }
        return (int) Math.round((distance + previous.getDistanceTo(depot)) * 10);
    }

    @JsonIgnore
    public List<ScheduledStop> getSchedule() {
        List<ScheduledStop> schedule = new ArrayList<>(stops.size());
        Location previous = depot;
        int departure = 0;
        for (Customer stop : stops) {
            int arrival = departure + (int) Math.ceil(previous.getDistanceTo(stop.getLocation()));
            int start = stop.getReadyTime() == null ? arrival : Math.max(arrival, stop.getReadyTime());
            schedule.add(new ScheduledStop(stop, arrival, start));
            departure = start + stop.getServiceDuration();
            previous = stop.getLocation();
        }
        return schedule;
    }

    @JsonIgnore
    public int getTotalLateness() {
        int late = 0;
        for (ScheduledStop stop : getSchedule()) {
            Integer due = stop.customer().getDueTime();
            if (due != null) {
                late += Math.max(0, stop.serviceStartTime() - due);
            }
        }
        return late;
    }

    public record ScheduledStop(Customer customer, int arrivalTime, int serviceStartTime) {}

    public Vehicle() {
    }

    public Vehicle(Long id, String name, int capacity, Location depot) {
        this.id = id;
        this.name = name;
        this.capacity = capacity;
        this.depot = depot;
    }
}

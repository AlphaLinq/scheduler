package com.szakdolgozat.scheduler.vehiclerouting.solver;

import com.szakdolgozat.scheduler.vehiclerouting.domain.Customer;
import com.szakdolgozat.scheduler.vehiclerouting.domain.Location;
import com.szakdolgozat.scheduler.vehiclerouting.domain.Vehicle;
import com.szakdolgozat.scheduler.vehiclerouting.domain.VehicleRoutingSolution;
import org.junit.jupiter.api.Test;
import org.optaplanner.core.api.score.buildin.hardsoft.HardSoftScore;
import org.optaplanner.test.api.score.stream.ConstraintVerifier;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class VehicleRoutingConstraintProviderTest {
    private final ConstraintVerifier<VehicleRoutingConstraintProvider, VehicleRoutingSolution> verifier =
            ConstraintVerifier.build(new VehicleRoutingConstraintProvider(), VehicleRoutingSolution.class, Vehicle.class);
    private final Location depot = new Location(0L, "Depot", 0.0, 0.0);

    @Test
    void capacityPenalizesSumOfDemandsAcrossRoute() {
        Vehicle vehicle = new Vehicle(1L, "Van", 10, depot);
        vehicle.getStops().addAll(List.of(new Customer(1L, "A", depot, 6), new Customer(2L, "B", depot, 6)));
        verifier.verifyThat().given(vehicle).scores(HardSoftScore.of(-2, 0));
    }

    @Test
    void distanceIncludesInterstopLegAndReturnToDepot() {
        Vehicle vehicle = new Vehicle(1L, "Van", 10, depot);
        Location near = new Location(1L, "Near", 0.1, 0.0);
        Location far = new Location(2L, "Far", 0.2, 0.0);
        vehicle.getStops().addAll(List.of(new Customer(1L, "A", near, 3), new Customer(2L, "B", far, 3)));
        verifier.verifyThat().given(vehicle).scores(HardSoftScore.of(0, -444));
    }

    @Test
    void consecutiveStopsWithSameDeadlineCannotBothStartOnTime() {
        Vehicle vehicle = new Vehicle(1L, "Van", 10, depot);
        vehicle.getStops().addAll(List.of(new Customer(1L, "A", depot, 3, 25, 0, 5),
                new Customer(2L, "B", depot, 3, 25, 0, 5)));
        verifier.verifyThat().given(vehicle).scores(HardSoftScore.of(-20, 0));
    }

    @Test
    void waitingAndServiceTimePropagateToNextStop() {
        Vehicle vehicle = new Vehicle(1L, "Van", 10, depot);
        vehicle.getStops().addAll(List.of(new Customer(1L, "A", depot, 3, 10, 20, 30),
                new Customer(2L, "B", depot, 3, 5, 0, 25)));
        assertEquals(List.of(0, 30), vehicle.getSchedule().stream().map(Vehicle.ScheduledStop::arrivalTime).toList());
        assertEquals(List.of(20, 30), vehicle.getSchedule().stream().map(Vehicle.ScheduledStop::serviceStartTime).toList());
        verifier.verifyThat().given(vehicle).scores(HardSoftScore.of(-5, 0));
    }
}

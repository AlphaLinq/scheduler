package com.szakdolgozat.scheduler.vehiclerouting.solver;

import com.szakdolgozat.scheduler.vehiclerouting.domain.Customer;
import com.szakdolgozat.scheduler.vehiclerouting.domain.Vehicle;
import org.optaplanner.core.api.score.buildin.hardsoft.HardSoftScore;
import org.optaplanner.core.api.score.stream.Constraint;
import org.optaplanner.core.api.score.stream.ConstraintFactory;
import org.optaplanner.core.api.score.stream.ConstraintProvider;

public class VehicleRoutingConstraintProvider implements ConstraintProvider {

    @Override
    public Constraint[] defineConstraints(ConstraintFactory factory) {
        return new Constraint[]{vehicleCapacity(factory), customerDueTime(factory), minimizeTotalDistance(factory)};
    }

    private Constraint vehicleCapacity(ConstraintFactory factory) {
        return factory.forEach(Vehicle.class)
                .penalize(HardSoftScore.ONE_HARD, vehicle -> Math.max(0,
                        vehicle.getStops().stream().mapToInt(Customer::getDemand).sum() - vehicle.getCapacity()))
                .asConstraint("Vehicle capacity");
    }

    private Constraint customerDueTime(ConstraintFactory factory) {
        return factory.forEach(Vehicle.class)
                .penalize(HardSoftScore.ONE_HARD, Vehicle::getTotalLateness)
                .asConstraint("Customer due time");
    }

    private Constraint minimizeTotalDistance(ConstraintFactory factory) {
        return factory.forEach(Vehicle.class)
                .penalize(HardSoftScore.ONE_SOFT, Vehicle::getRouteDistanceTenths)
                .asConstraint("Minimize total distance");
    }
}

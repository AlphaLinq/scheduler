package com.szakdolgozat.scheduler.config;
import com.szakdolgozat.scheduler.cloudbalancing.domain.CloudBalance;
import com.szakdolgozat.scheduler.cloudbalancing.domain.CloudProcess;
import com.szakdolgozat.scheduler.cloudbalancing.solver.CloudBalancingConstraintProvider;
import com.szakdolgozat.scheduler.timetable.domain.Lesson;
import com.szakdolgozat.scheduler.timetable.domain.TimeTable;
import com.szakdolgozat.scheduler.timetable.solver.TimeTableConstraintProvider;
import com.szakdolgozat.scheduler.vehiclerouting.domain.Vehicle;
import com.szakdolgozat.scheduler.vehiclerouting.domain.VehicleRoutingSolution;
import com.szakdolgozat.scheduler.vehiclerouting.solver.VehicleRoutingConstraintProvider;
import org.optaplanner.core.api.score.ScoreManager;
import org.optaplanner.core.api.score.buildin.hardsoft.HardSoftScore;
import org.optaplanner.core.api.solver.SolverFactory;
import org.optaplanner.core.config.solver.SolverConfig;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OptaPlannerConfig {

    @Bean(name = "timeTableSolverConfig")
    public SolverConfig timeTableSolverConfig() {
        return new SolverConfig()
                .withSolutionClass(TimeTable.class)
                .withEntityClasses(Lesson.class)
                .withConstraintProviderClass(TimeTableConstraintProvider.class);
    }

    @Bean(name = "cloudBalanceSolverConfig")
    public SolverConfig cloudBalanceSolverConfig() {
        return new SolverConfig()
                .withSolutionClass(CloudBalance.class)
                .withEntityClasses(CloudProcess.class)
                .withConstraintProviderClass(CloudBalancingConstraintProvider.class);
    }

    @Bean(name = "vehicleRoutingSolverConfig")
    public SolverConfig vehicleRoutingSolverConfig() {
        return new SolverConfig()
                .withSolutionClass(VehicleRoutingSolution.class)
                .withEntityClasses(Vehicle.class)
                .withConstraintProviderClass(VehicleRoutingConstraintProvider.class);
    }

    @Bean(name = "timeTableScoreManager")
    public ScoreManager<TimeTable, HardSoftScore> timeTableScoreManager(
            @Qualifier("timeTableSolverConfig") SolverConfig config) {
        return ScoreManager.create(SolverFactory.<TimeTable>create(config));
    }

    @Bean(name = "cloudBalanceScoreManager")
    public ScoreManager<CloudBalance, HardSoftScore> cloudBalanceScoreManager(
            @Qualifier("cloudBalanceSolverConfig") SolverConfig config) {
        return ScoreManager.create(SolverFactory.<CloudBalance>create(config));
    }

    @Bean(name = "vehicleRoutingScoreManager")
    public ScoreManager<VehicleRoutingSolution, HardSoftScore> vehicleRoutingScoreManager(
            @Qualifier("vehicleRoutingSolverConfig") SolverConfig config) {
        return ScoreManager.create(SolverFactory.<VehicleRoutingSolution>create(config));
    }
}

package com.szakdolgozat.scheduler.config;

import org.optaplanner.core.api.solver.Solver;
import org.optaplanner.core.api.solver.SolverFactory;
import org.optaplanner.core.api.solver.event.BestSolutionChangedEvent;
import org.optaplanner.core.config.solver.SolverConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.BiFunction;
import java.util.function.Consumer;

@Component
public class SolverRunner implements DisposableBean {
    private static final Logger log = LoggerFactory.getLogger(SolverRunner.class);
    private final Semaphore slots;
    private final ExecutorService streams;
    private final ScheduledExecutorService heartbeats = Executors.newScheduledThreadPool(2);

    public SolverRunner(@Value("${scheduler.concurrent-solves:4}") int concurrentSolves) {
        slots = new Semaphore(concurrentSolves);
        streams = Executors.newFixedThreadPool(concurrentSolves);
    }

    public static <S> Solver<S> build(SolverConfig config, int timeLimit) {
        if (timeLimit < 1 || timeLimit > 60) {
            throw new IllegalArgumentException("timeLimit must be between 1 and 60 seconds");
        }
        return SolverFactory.<S>create(config.copyConfig().withTerminationSpentLimit(Duration.ofSeconds(timeLimit)))
                .buildSolver();
    }

    public <S> S solve(Solver<S> solver, S problem) {
        acquire();
        try {
            return solver.solve(problem);
        } finally {
            slots.release();
        }
    }

    public <S, I, R> R collect(Solver<S> solver, S problem,
                               BiFunction<Integer, BestSolutionChangedEvent<S>, I> snapshot,
                               BiFunction<S, List<I>, R> result) {
        acquire();
        try {
            return collect(solver, problem, snapshot, result, ignored -> {});
        } finally {
            slots.release();
        }
    }

    private <S, I, R> R collect(Solver<S> solver, S problem,
                                BiFunction<Integer, BestSolutionChangedEvent<S>, I> snapshot,
                                BiFunction<S, List<I>, R> result, Consumer<I> publish) {
        List<I> history = new ArrayList<>();
        solver.addEventListener(event -> {
            I iteration = snapshot.apply(history.size() + 1, event);
            history.add(iteration);
            publish.accept(iteration);
        });
        return result.apply(solver.solve(problem), history);
    }

    public <S, I, R> void stream(Solver<S> solver, S problem,
                                 BiFunction<Integer, BestSolutionChangedEvent<S>, I> snapshot,
                                 BiFunction<S, List<I>, R> result, SseEmitter emitter) {
        acquire();
        AtomicBoolean disconnected = new AtomicBoolean();
        Runnable cancel = () -> {
            disconnected.set(true);
            if (solver.isSolving()) solver.terminateEarly();
        };
        emitter.onCompletion(cancel);
        emitter.onTimeout(cancel);
        emitter.onError(error -> cancel.run());
        try {
            streams.execute(() -> {
                try {
                    var heartbeat = heartbeats.scheduleWithFixedDelay(() -> {
                        if (disconnected.get()) {
                            solver.terminateEarly();
                        } else {
                            send(emitter, SseEmitter.event().comment("keep-alive"), cancel);
                        }
                    }, 2, 2, TimeUnit.SECONDS);
                    try {
                        if (disconnected.get()) return;
                        R solved = collect(solver, problem, snapshot, result, iteration -> {
                            if (!disconnected.get()) {
                                send(emitter, SseEmitter.event().name("iteration").data(iteration), cancel);
                            }
                        });
                        if (!disconnected.get()) {
                            send(emitter, SseEmitter.event().name("complete").data(solved), cancel);
                        }
                    } catch (RuntimeException error) {
                        log.error("Live solve failed", error);
                        if (!disconnected.get()) {
                            send(emitter, SseEmitter.event().name("solve-error")
                                    .data(Map.of("message", "The solver could not finish this run.")), cancel);
                        }
                    } finally {
                        heartbeat.cancel(false);
                        emitter.complete();
                    }
                } finally {
                    slots.release();
                }
            });
        } catch (RejectedExecutionException error) {
            slots.release();
            throw new SolverBusyException();
        }
    }

    private void send(SseEmitter emitter, SseEmitter.SseEventBuilder event, Runnable cancel) {
        try {
            emitter.send(event);
        } catch (IOException | IllegalStateException error) {
            cancel.run();
        }
    }

    private void acquire() {
        if (!slots.tryAcquire()) {
            throw new SolverBusyException();
        }
    }

    @Override
    public void destroy() {
        streams.shutdownNow();
        heartbeats.shutdownNow();
    }

    public static final class SolverBusyException extends RuntimeException {
        public SolverBusyException() {
            super("All solvers are busy. Try again shortly.");
        }
    }
}

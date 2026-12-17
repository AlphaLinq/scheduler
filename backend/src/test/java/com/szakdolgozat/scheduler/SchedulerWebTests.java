package com.szakdolgozat.scheduler;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.asyncDispatch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class SchedulerWebTests {
    @Autowired
    private MockMvc mvc;

    @ParameterizedTest
    @ValueSource(strings = {"timetable", "cloudbalance", "vehiclerouting"})
    void demoRoutesForwardToFrontend(String page) throws Exception {
        mvc.perform(get("/" + page)).andExpect(forwardedUrl("/index.html"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"timetable", "cloudbalance", "vehiclerouting"})
    void invalidInputReturnsBadRequest(String domain) throws Exception {
        mvc.perform(post("/api/" + domain + "/solve").contentType(MediaType.APPLICATION_JSON).content("{"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.status").value(400));
        mvc.perform(get("/api/" + domain + "/demo").param("timeLimit", "abc"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.status").value(400));
        mvc.perform(get("/api/" + domain + "/demo/stream").param("timeLimit", "0")
                        .accept(MediaType.TEXT_EVENT_STREAM))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.status").value(400));
    }

    @ParameterizedTest
    @ValueSource(strings = {"timetable", "cloudbalance", "vehiclerouting"})
    void liveStreamSendsIterationsAndCompletion(String domain) throws Exception {
        var run = mvc.perform(get("/api/" + domain + "/demo/stream").param("timeLimit", "1")
                        .accept(MediaType.TEXT_EVENT_STREAM))
                .andExpect(request().asyncStarted()).andReturn();
        run.getAsyncResult(8000);
        mvc.perform(asyncDispatch(run))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("event:iteration")))
                .andExpect(content().string(containsString("event:complete")))
                .andExpect(content().string(containsString("finalSolution")));
    }

    @Test
    void bodyValidationPreservesTheInvalidFieldNames() throws Exception {
        mvc.perform(post("/api/timetable/solve").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(containsString("lessonList")));
    }

    @Test
    void unknownPathIsNotA500() throws Exception {
        mvc.perform(get("/missing-page")).andExpect(status().isNotFound());
    }

    private static final String CLOUD = """
            {"computerList":[{"id":0,"cpuPower":8,"memory":8,"networkBandwidth":8,"cost":5}],
             "processList":[
                {"id":1,"requiredCpuPower":6,"requiredMemory":1,"requiredBandwidth":1,"computer":{"id":0}},
                {"id":2,"requiredCpuPower":6,"requiredMemory":1,"requiredBandwidth":1,"computer":%s}]}
            """;

    @ParameterizedTest
    @ValueSource(strings = {"solve", "solve/iterations"})
    void preassignedProcessesShareTheListedComputer(String endpoint) throws Exception {
        String result = endpoint.equals("solve") ? "$" : "$.finalSolution";
        mvc.perform(post("/api/cloudbalance/" + endpoint).param("timeLimit", "1")
                        .contentType(MediaType.APPLICATION_JSON).content(CLOUD.formatted("""
                                {"id":0,"cpuPower":100,"cost":1}
                                """)))
                .andExpect(status().isOk())
                .andExpect(jsonPath(result + ".score.hardScore").value(-1))
                .andExpect(jsonPath(result + ".score.softScore").value(-5))
                .andExpect(jsonPath(result + ".score.feasible").value(false))
                .andExpect(jsonPath(result + ".processList[1].computer.cpuPower").value(8));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{}", """
            {"id":9}
            """})
    void unknownComputerIsRejected(String reference) throws Exception {
        mvc.perform(post("/api/cloudbalance/solve").contentType(MediaType.APPLICATION_JSON)
                        .content(CLOUD.formatted(reference)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").value(containsString("Unknown computer")));
    }

    @ParameterizedTest
    @ValueSource(strings = {"solve", "solve/iterations"})
    void rejectsAssignmentsOutsideTimetableRanges(String endpoint) throws Exception {
        String template = """
                {"roomList":[{"roomName":"A"}],
                 "timeSlotList":[{"dayOfWeek":"MONDAY","startTime":"08:30","endTime":"09:30"}],
                 "lessonList":[{"id":1,"subject":"Math","teacher":"T","studentGroup":"G",
                    "room":{"roomName":"%s"},"timeSlot":{"dayOfWeek":"%s","startTime":"08:30","endTime":"%s"}}]}
                """;
        for (String invalid : new String[]{template.formatted("B", "MONDAY", "09:30"),
                template.formatted("A", "SUNDAY", "09:30"), template.formatted("A", "MONDAY", "09:40")}) {
            mvc.perform(post("/api/timetable/" + endpoint).contentType(MediaType.APPLICATION_JSON).content(invalid))
                    .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").value(containsString("Unknown")));
        }
        mvc.perform(post("/api/timetable/" + endpoint).param("timeLimit", "1")
                        .contentType(MediaType.APPLICATION_JSON).content(template.formatted("A", "MONDAY", "09:30")))
                .andExpect(status().isOk());
    }
}

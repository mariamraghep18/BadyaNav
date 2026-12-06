package com.badynav.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.Objects;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class NavigationControllerTest {
    private static final @NonNull MediaType JSON = Objects.requireNonNull(MediaType.APPLICATION_JSON);

    @Autowired
    MockMvc mvc;

    @Test
    void health() throws Exception {
        mvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.nodes").value(82))
                .andExpect(jsonPath("$.segments").value(89))
                .andExpect(jsonPath("$.buildings").value(9))
                .andExpect(jsonPath("$.published").value(false));
    }

    @Test
    void campusDirectoryContainsNineEntriesAndPendingNonCdsStatus() throws Exception {
        mvc.perform(get("/api/v1/campus/buildings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(9))
                .andExpect(jsonPath("$[?(@.id=='master-cafeteria')].navigationStatus").value("pending_data"))
                .andExpect(jsonPath("$[?(@.id=='bayt')].navigationStatus").value("pending_data"))
                .andExpect(jsonPath("$[?(@.id=='gym')].navigationStatus").value("pending_data"))
                .andExpect(
                        jsonPath("$[?(@.id=='computing-data-science')].navigationStatus").value("provisional_graph"));
    }

    @Test
    void search() throws Exception {
        mvc.perform(get("/api/v1/search").param("q", "CS127"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].entrancePointIds.length()").value(2));
    }

    @Test
    void routeCalculatesAndPreservesUnverifiedAccessibility() throws Exception {
        mvc.perform(
                post("/api/v1/routes/calculate")
                        .contentType(JSON)
                        .content(
                                """
                                        {"startPointId":"CDS-F0-LOBBY","destinationPointId":"CS127","preferences":{"transport":"WALKING","verticalTransition":"BEST_AVAILABLE"}}
                                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.graphStatus").value("prototype-simulation"))
                .andExpect(jsonPath("$.published").value(false))
                .andExpect(jsonPath("$.primaryRoute.originPointId").value("CDS-F0-LOBBY"))
                .andExpect(jsonPath("$.primaryRoute.verifiedAccessible").value(false));
    }

    @Test
    void invalidOrigin() throws Exception {
        mvc.perform(post("/api/v1/routes/calculate")
                        .contentType(JSON)
                        .content(
                                """
                                        {"startPointId":"invalid","destinationPointId":"CS127","preferences":{"transport":"WALKING","verticalTransition":"BEST_AVAILABLE"}}
                                        """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void graphAndFloorPlanWebp() throws Exception {
        mvc.perform(get("/api/v1/routing/graph"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.points.length()").value(82))
                .andExpect(jsonPath("$.segments.length()").value(89));

        mvc.perform(get("/api/v1/floor-plans/ground"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/webp"));
    }
}

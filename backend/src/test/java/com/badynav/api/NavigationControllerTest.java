package com.badynav.api;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class NavigationControllerTest {
    @Autowired MockMvc mvc;
    @Test void health() throws Exception {
        mvc.perform(get("/api/v1/health")).andExpect(status().isOk())
            .andExpect(jsonPath("$.nodes").value(82)).andExpect(jsonPath("$.published").value(false));
    }
    @Test void search() throws Exception {
        mvc.perform(get("/api/v1/search").param("q", "CS127")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].entrancePointIds.length()").value(2));
    }
    @Test void route() throws Exception {
        mvc.perform(post("/api/v1/routes/calculate").contentType(MediaType.APPLICATION_JSON).content("""
            {"startPointId":"CDS-F0-LOBBY","destinationPointId":"CS127","preferences":{"transport":"WALKING","verticalTransition":"BEST_AVAILABLE"}}
            """)).andExpect(status().isOk()).andExpect(jsonPath("$.graphStatus").value("prototype-simulation"))
            .andExpect(jsonPath("$.primaryRoute.originPointId").value("CDS-F0-LOBBY"));
    }
    @Test void invalidOrigin() throws Exception {
        mvc.perform(get("/api/v1/routes/calculate").param("start", "invalid").param("end", "CS127"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }
    @Test void graph() throws Exception {
        mvc.perform(get("/api/v1/routing/graph")).andExpect(status().isOk())
            .andExpect(jsonPath("$.points.length()").value(82)).andExpect(jsonPath("$.segments.length()").value(89));
    }
}

package com.badynav.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class PoiEntranceId implements Serializable {
    @Column(name = "poi_id", length = 100)
    private String poiId;

    @Column(name = "map_point_id", length = 100)
    private String mapPointId;

    public PoiEntranceId() {}

    public PoiEntranceId(String poiId, String mapPointId) {
        this.poiId = poiId;
        this.mapPointId = mapPointId;
    }

    public String getPoiId() { return poiId; }
    public void setPoiId(String poiId) { this.poiId = poiId; }
    public String getMapPointId() { return mapPointId; }
    public void setMapPointId(String mapPointId) { this.mapPointId = mapPointId; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof PoiEntranceId that)) return false;
        return Objects.equals(poiId, that.poiId) && Objects.equals(mapPointId, that.mapPointId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(poiId, mapPointId);
    }
}

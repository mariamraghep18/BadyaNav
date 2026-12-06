package com.badynav.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "poi_entrances")
public class PoiEntranceEntity {
    @EmbeddedId
    private PoiEntranceId id;

    @Column(name = "entrance_order", nullable = false)
    private int entranceOrder;

    public PoiEntranceEntity() {}

    public PoiEntranceEntity(PoiEntranceId id, int entranceOrder) {
        this.id = id;
        this.entranceOrder = entranceOrder;
    }

    public PoiEntranceId getId() { return id; }
    public void setId(PoiEntranceId id) { this.id = id; }
    public int getEntranceOrder() { return entranceOrder; }
    public void setEntranceOrder(int entranceOrder) { this.entranceOrder = entranceOrder; }
}

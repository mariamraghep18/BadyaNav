package com.badynav.service;

import com.badynav.domain.SharedRouteEntity;
import com.badynav.repository.SharedRouteRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ShareService {
    private static final SecureRandom RNG = new SecureRandom();
    private final SharedRouteRepository shareRepository;

    public ShareService(SharedRouteRepository shareRepository) {
        this.shareRepository = shareRepository;
    }

    public record CreatedShareResult(SharedRouteEntity entity, String revokeToken) {
    }

    @Transactional
    public CreatedShareResult createShare(
            String originPointId,
            String destinationId,
            String destinationNameEn,
            String destinationNameAr,
            String buildingId,
            String checkpointLabel,
            String verticalPreference,
            Double totalDistanceMeters,
            String routeSnapshotJson,
            String userId) {
        byte[] raw = new byte[18];
        RNG.nextBytes(raw);
        String revokeToken = HexFormat.of().formatHex(raw);

        SharedRouteEntity entity = new SharedRouteEntity();
        entity.setShareId("shr-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12));
        entity.setOriginPointId(originPointId);
        entity.setDestinationId(destinationId);
        entity.setDestinationNameEn(destinationNameEn);
        entity.setDestinationNameAr(
                destinationNameAr == null || destinationNameAr.isBlank() ? destinationNameEn : destinationNameAr);
        entity.setBuildingId(buildingId);
        entity.setCheckpointLabel(checkpointLabel);
        entity.setVerticalPreference(verticalPreference == null ? "any" : verticalPreference);
        entity.setTotalDistanceMeters(totalDistanceMeters);
        entity.setRouteSnapshotJson(routeSnapshotJson);
        entity.setCreatedByUserId(userId);
        entity.setRevokeTokenHash(sha256(revokeToken));
        entity.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
        return new CreatedShareResult(shareRepository.save(entity), revokeToken);
    }

    public SharedRouteEntity getActiveShare(String shareId) {
        SharedRouteEntity entity = shareRepository.findByShareId(shareId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Share link not found"));
        if (entity.getRevokedAt() != null || !entity.getExpiresAt().isAfter(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "Share link has been revoked or expired");
        }
        return entity;
    }

    @Transactional
    public void revokeShare(String shareId, String callerUserId, String callerRole, String providedRevokeToken) {
        SharedRouteEntity entity = shareRepository.findByShareId(shareId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Share link not found"));

        boolean isAdmin = "ADMIN".equals(callerRole) || "SUPER_ADMIN".equals(callerRole);
        boolean isOwner = entity.getCreatedByUserId() != null
                && callerUserId != null
                && entity.getCreatedByUserId().equals(callerUserId);
        boolean validSecret = providedRevokeToken != null
                && !providedRevokeToken.isBlank()
                && entity.getRevokeTokenHash() != null
                && MessageDigest.isEqual(
                        sha256(providedRevokeToken.trim()).getBytes(StandardCharsets.UTF_8),
                        entity.getRevokeTokenHash().getBytes(StandardCharsets.UTF_8));

        if (!isAdmin && !isOwner && !validSecret) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Missing share ownership or valid X-Share-Revoke-Token");
        }

        entity.setRevokedAt(Instant.now());
        shareRepository.save(entity);
    }

    private static String sha256(String value) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}

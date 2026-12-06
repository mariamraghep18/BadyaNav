# Multi-stage build for BADYNAV Spring Boot 3.5.16 / Java 21 API
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
COPY data ./data
RUN mvn -B package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/badynav-api-2.0.0.jar app.jar
EXPOSE 3000
ENTRYPOINT ["sh", "-c", "exec java -XX:TieredStopAtLevel=1 -XX:MaxRAMPercentage=60.0 -Djava.security.egd=file:/dev/./urandom -Dspring.profiles.active=${SPRING_PROFILES_ACTIVE:-postgres} -Dserver.address=0.0.0.0 -Dserver.port=${PORT:-3000} -jar /app/app.jar"]
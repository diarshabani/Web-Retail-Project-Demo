# --- Build stage ---
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn package -DskipTests -B

# --- Runtime stage ---
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

RUN addgroup -S app && adduser -S app -G app
RUN mkdir -p /app/uploads && chown app:app /app/uploads

COPY --from=build /build/target/*.jar app.jar

USER app
EXPOSE 4000

ENTRYPOINT ["java", "-jar", "app.jar"]

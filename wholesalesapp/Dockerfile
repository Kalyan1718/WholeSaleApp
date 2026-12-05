# ==============================================================================
# Multi-Stage Dockerfile for Spring Boot (Java 25)
# Optimized for Cloud Deployment (Render Free Tier - 512MB RAM)
# ==============================================================================

# Stage 1: Build the Application
FROM eclipse-temurin:25-jdk AS builder
WORKDIR /build

# Copy Maven wrapper and POM first to leverage Docker layer caching
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw

# Copy source code and build the JAR
COPY src src
RUN ./mvnw clean package -DskipTests

# Stage 2: Minimal Runtime Environment
FROM eclipse-temurin:25-jre
WORKDIR /app

# Copy the built JAR from builder stage
COPY --from=builder /build/target/wholesalesapp-0.0.1-SNAPSHOT.jar app.jar

# Render assigns dynamic PORT environment variable (default 7777 if unset)
ENV PORT=7777
EXPOSE ${PORT}

# JVM Memory Tuning for 512MB container:
# -Xmx350m limits heap to 350MB, leaving ~160MB for JVM metaspace, thread stacks, and OS
ENTRYPOINT ["sh", "-c", "java -Xmx350m -Xss512k -Dserver.port=${PORT:-7777} -jar app.jar --spring.profiles.active=dev"]

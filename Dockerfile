# Stage 1: Build React/Vite frontend
FROM node:20-alpine AS frontend-build
WORKDIR /admin-ui
COPY admin-ui/package*.json ./
RUN npm install
COPY admin-ui/ .
RUN npm run build

# Stage 2: Build Spring Boot backend (with frontend static files)
FROM maven:3.9-eclipse-temurin-17 AS backend-build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -q
COPY src ./src
COPY --from=frontend-build /admin-ui/dist ./src/main/resources/static/workflow
RUN mvn package -DskipTests -q

# Stage 3: Final image
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=backend-build /app/target/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]

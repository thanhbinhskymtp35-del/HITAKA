# =========================================================
# Stage 1: Build & Publish
# =========================================================
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /app

# Copy solution and project files for layer caching
COPY HitakaSolution.sln ./
COPY src/Hitaka.Core/Hitaka.Core.csproj src/Hitaka.Core/
COPY src/Hitaka.Services/Hitaka.Services.csproj src/Hitaka.Services/
COPY src/Hitaka.Api/Hitaka.Api.csproj src/Hitaka.Api/

# Restore dependencies
RUN dotnet restore src/Hitaka.Api/Hitaka.Api.csproj

# Copy all source files
COPY src/ src/

# Build and publish release binaries
WORKDIR /app/src/Hitaka.Api
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

# =========================================================
# Stage 2: Runtime
# =========================================================
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_URLS=http://+:5000
ENV ASPNETCORE_ENVIRONMENT=Production

# Install curl for container health check
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

# Copy compiled files from build stage
COPY --from=build /app/publish .

# Create storage directory for uploads volume
RUN mkdir -p /app/wwwroot/uploads/products /app/wwwroot/uploads/articles

EXPOSE 5000

# Container healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -f http://localhost:5000/api/health || exit 1

ENTRYPOINT ["dotnet", "Hitaka.Api.dll"]

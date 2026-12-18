# Multi-stage Dockerfile for BizCraft Solutions ASP.NET Core 8 Web API
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY BizCraft.Api.csproj nuget.config ./
RUN dotnet restore BizCraft.Api.csproj

COPY . ./
RUN dotnet publish BizCraft.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
RUN mkdir -p /app/App_Data

ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 10000

ENTRYPOINT ["sh", "-c", "dotnet BizCraft.Api.dll --urls http://0.0.0.0:${PORT:-10000}"]

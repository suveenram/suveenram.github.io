# Build from the repository root:  docker build -f api/Dockerfile -t portfolio-api .
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY api/SuveenRam.Portfolio.Api.csproj api/
RUN dotnet restore api/SuveenRam.Portfolio.Api.csproj
COPY shared/ shared/
COPY api/ api/
RUN dotnet publish api/SuveenRam.Portfolio.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
# The host's proxy handles HTTPS. This setting makes the app trust the address and scheme it passes on.
ENV ASPNETCORE_FORWARDEDHEADERS_ENABLED=true
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "SuveenRam.Portfolio.Api.dll"]

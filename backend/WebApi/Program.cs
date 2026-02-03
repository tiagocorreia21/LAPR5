using Application.Services;
using Microsoft.EntityFrameworkCore;
using Application.IServices;
using DDDSample1.Domain.Shared;
using DataModel;
using Microsoft.Data.Sqlite;
using DataModel.Repository;
using Domain.IRepository;
using WebApi;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// 1. READ CONFIGURATION FLAG
// If this is true (Localhost), we use SQLite. If false (VM/Prod), we use Postgres.
bool useInMemory = builder.Configuration.GetValue<bool>("UseInMemoryDatabase");

//=====================================================================================================================
// DATABASE CONFIGURATION (The Switch)
//=====================================================================================================================

if (useInMemory)
{
    // --------------------------------------
    // OPTION A: SQLite In-Memory (Local Dev)
    // --------------------------------------
    var keepAliveConnection = new SqliteConnection("DataSource=:memory:");
    keepAliveConnection.Open();
    
    builder.Services.AddDbContext<AbsanteeContext>(options =>
        options.UseSqlite(keepAliveConnection)
    );
}
else
{
    // --------------------------------------
    // OPTION B: PostgreSQL (VM / Docker)
    // --------------------------------------
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    builder.Services.AddDbContext<AbsanteeContext>(options =>
        options.UseNpgsql(connectionString)
    );
}

//=====================================================================================================================
// AUTH0 CONFIGURATION
//=====================================================================================================================
var auth0Domain = builder.Configuration["Auth0:Domain"];
var auth0Audience = builder.Configuration["Auth0:Audience"] ?? $"https://{auth0Domain}/api/v2/";

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.Authority = $"https://{auth0Domain}/";
    options.Audience = auth0Audience;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        NameClaimType = ClaimTypes.NameIdentifier,
        RoleClaimType = "https://schemas.portmanagement.com/roles",
        ValidateIssuer = true,
        ValidIssuer = $"https://{auth0Domain}/",
        ValidateAudience = true,
        ValidAudience = auth0Audience,
        ValidateLifetime = true
    };
});

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireClaim("https://schemas.portmanagement.com/roles", "Administrator"));
    options.AddPolicy("PortAuthorityOnly", policy => policy.RequireClaim("https://schemas.portmanagement.com/roles", "PortAuthority"));
    options.AddPolicy("LogisticsOperatorOnly", policy => policy.RequireClaim("https://schemas.portmanagement.com/roles", "LogisticOperator"));
    options.AddPolicy("ShippingAgentOnly", policy => policy.RequireClaim("https://schemas.portmanagement.com/roles", "ShippingAgent"));
});

//=====================================================================================================================
// DEPENDENCY INJECTION (Services & Repositories)
//=====================================================================================================================

// Repositories
builder.Services.AddScoped<IShippingAgentOrganizationRepository, ShippingAgentOrganizationRepository>();
builder.Services.AddScoped<IShippingAgentRepresentativeRepository, ShippingAgentRepresentativeRepository>();
builder.Services.AddScoped<IDockRepository, DockRepository>();
builder.Services.AddScoped<IStorageAreaRepository, StorageAreaRepository>();
builder.Services.AddScoped<IResourceRepository, ResourceRepository>();
builder.Services.AddScoped<IVesselRecordRepository, VesselRecordRepository>();
builder.Services.AddScoped<IVesselTypeRepository, VesselTypeRepository>();
builder.Services.AddScoped<IQualificationRepository, QualificationRepository>();
builder.Services.AddScoped<IStaffRepository, StaffRepository>();
builder.Services.AddScoped<IVesselVisitNotificationRepository, VesselVisitNotificationRepository>();
builder.Services.AddScoped<IContainerRepository, ContainerRepository>();
builder.Services.AddScoped<ICargoManifestRepository, CargoManifestRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IUnitOfWork, DataModel.UnitOfWork.UnitOfWork>();

// Services
builder.Services.AddScoped<IShippingAgentOrganizationService, ShippingAgentOrganizationService>();
builder.Services.AddScoped<IShippingAgentRepresentativeService, ShippingAgentRepresentativeService>();
builder.Services.AddScoped<IDockService, DockService>();
builder.Services.AddScoped<IStorageAreaService, StorageAreaService>();
builder.Services.AddScoped<IResourceService, ResourceService>();
builder.Services.AddScoped<IVesselRecordService, VesselRecordService>();
builder.Services.AddScoped<IVesselTypeService, VesselTypeService>();
builder.Services.AddScoped<IQualificationService, QualificationService>();
builder.Services.AddScoped<IStaffService, StaffService>();
builder.Services.AddScoped<IVesselVisitNotificationsService, VesselVisitNotificationsService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<ISystemUserService, SystemUserService>();

// Scheduling Services (Sprint B)
builder.Services.AddScoped<Application.Scheduling.ISchedulingFacade, Application.Scheduling.SchedulingFacade>();
builder.Services.AddHttpClient<Application.Scheduling.Infrastructure.ISchedulerHttpClient, Application.Scheduling.Infrastructure.SchedulerHttpClient>(client =>
{
    var schedulerBaseUrl = builder.Configuration["Scheduler:BaseUrl"] ?? "http://localhost:5000";
    client.BaseAddress = new Uri(schedulerBaseUrl);
    client.Timeout = TimeSpan.FromSeconds(30);
});

// Auth0 Helpers
builder.Services.AddHttpClient<IAuth0ManagementService, Auth0ManagementService>();
builder.Services.Configure<Application.Configuration.Auth0Options>(builder.Configuration.GetSection("Auth0"));
builder.Services.AddHttpClient<Auth0InvitationService>();

// CORS & Swagger
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowSPA", policy =>
    {
        policy.WithOrigins("http://localhost:4200", "https://yessenia-telephotographic-nonlibelously.ngrok-free.dev")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

//=====================================================================================================================
// DB INITIALIZATION (The Logic Switch)
//=====================================================================================================================

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var dbContext = services.GetRequiredService<AbsanteeContext>();

    if (useInMemory)
    {
        // --------------------------------------
        // OPTION A: Initialize SQLite (Seed Data)
        // --------------------------------------
        try
        {
            Console.WriteLine("💾 Creating SQLite in-memory database...");
            dbContext.Database.EnsureCreated();
            Console.WriteLine("✅ SQLite created.");
            
            await DataSeeder.SeedAsync(services);
            Console.WriteLine("✅ Data Seeded.");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Error creating SQLite DB: {ex.Message}");
        }
    }
    else
    {
        // --------------------------------------
        // OPTION B: Initialize Postgres (Migrate)
        // --------------------------------------
        try
        {
            Console.WriteLine("🐘 Checking Postgres connection...");
            if (dbContext.Database.CanConnect())
            {
                var pendingMigrations = dbContext.Database.GetPendingMigrations();
                if (pendingMigrations.Any())
                {
                    Console.WriteLine($"Applying {pendingMigrations.Count()} migrations...");
                    dbContext.Database.Migrate();
                    Console.WriteLine("✅ Migrations applied.");
                }
                else
                {
                    Console.WriteLine("✅ Database up to date.");
                }
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"⚠️ DB Connection Error: {ex.Message}");
        }
    }
}

//=====================================================================================================================
// PIPELINE
//=====================================================================================================================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// app.UseHttpsRedirection(); // Often better to disable this on the VM if Nginx/Ngrok handles SSL
app.UseCors("AllowSPA");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

public partial class Program { }